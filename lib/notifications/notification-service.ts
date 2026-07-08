/**
 * Notification Service Abstraction
 * Supports Email (Resend), SMS, and WhatsApp notifications
 */

export interface NotificationPayload {
  to: string | string[]
  subject?: string
  message: string
  data?: Record<string, any>
}

export interface EmailPayload extends NotificationPayload {
  html?: string
  from?: string
  replyTo?: string
  attachments?: Array<{
    filename: string
    content: Buffer | string
  }>
}

export interface SMSPayload extends NotificationPayload {
  from?: string
}

export interface WhatsAppPayload extends NotificationPayload {
  from?: string
  mediaUrl?: string
}

export interface NotificationResult {
  success: boolean
  messageId?: string
  error?: string
}

export interface NotificationProvider {
  send(payload: NotificationPayload): Promise<NotificationResult>
}

/**
 * Email Provider using Resend
 */
export class EmailProvider implements NotificationProvider {
  private apiKey: string
  private defaultFrom: string

  constructor(apiKey?: string, defaultFrom?: string) {
    this.apiKey = apiKey || process.env.RESEND_API_KEY || ''
    this.defaultFrom =
      defaultFrom || process.env.EMAIL_FROM || 'noreply@graphicpro.com'
  }

  async send(payload: EmailPayload): Promise<NotificationResult> {
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: payload.from || this.defaultFrom,
          to: Array.isArray(payload.to) ? payload.to : [payload.to],
          subject: payload.subject,
          text: payload.message,
          html: payload.html,
          reply_to: payload.replyTo,
          attachments: payload.attachments,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        return {
          success: false,
          error: error.message || 'Email sending failed',
        }
      }

      const data = await response.json()
      return {
        success: true,
        messageId: data.id,
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      }
    }
  }
}

/**
 * SMS Provider (Abstract - can be configured for Twilio, Termii, etc.)
 */
export class SMSProvider implements NotificationProvider {
  private apiKey: string
  private apiUrl: string
  private senderId: string

  constructor(config?: {
    apiKey?: string
    apiUrl?: string
    senderId?: string
  }) {
    this.apiKey = config?.apiKey || process.env.SMS_API_KEY || ''
    this.apiUrl = config?.apiUrl || process.env.SMS_API_URL || ''
    this.senderId = config?.senderId || process.env.SMS_SENDER_ID || 'GraphicPro'
  }

  async send(payload: SMSPayload): Promise<NotificationResult> {
    try {
      // Generic SMS implementation - adjust based on your provider
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: payload.to,
          from: payload.from || this.senderId,
          message: payload.message,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        return {
          success: false,
          error: error.message || 'SMS sending failed',
        }
      }

      const data = await response.json()
      return {
        success: true,
        messageId: data.message_id || data.id,
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      }
    }
  }
}

/**
 * WhatsApp Provider
 */
export class WhatsAppProvider implements NotificationProvider {
  private apiKey: string
  private apiUrl: string
  private fromNumber: string

  constructor(config?: {
    apiKey?: string
    apiUrl?: string
    fromNumber?: string
  }) {
    this.apiKey = config?.apiKey || process.env.WHATSAPP_API_KEY || ''
    this.apiUrl =
      config?.apiUrl || process.env.WHATSAPP_API_URL || ''
    this.fromNumber =
      config?.fromNumber || process.env.WHATSAPP_FROM_NUMBER || ''
  }

  async send(payload: WhatsAppPayload): Promise<NotificationResult> {
    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          to: payload.to,
          from: payload.from || this.fromNumber,
          body: payload.message,
          media_url: payload.mediaUrl,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        return {
          success: false,
          error: error.message || 'WhatsApp sending failed',
        }
      }

      const data = await response.json()
      return {
        success: true,
        messageId: data.message_id || data.id,
      }
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
      }
    }
  }
}

/**
 * Unified Notification Service
 */
export class NotificationService {
  private emailProvider: EmailProvider
  private smsProvider: SMSProvider
  private whatsappProvider: WhatsAppProvider

  constructor() {
    this.emailProvider = new EmailProvider()
    this.smsProvider = new SMSProvider()
    this.whatsappProvider = new WhatsAppProvider()
  }

  /**
   * Send email notification
   */
  async sendEmail(payload: EmailPayload): Promise<NotificationResult> {
    return this.emailProvider.send(payload)
  }

  /**
   * Send SMS notification
   */
  async sendSMS(payload: SMSPayload): Promise<NotificationResult> {
    return this.smsProvider.send(payload)
  }

  /**
   * Send WhatsApp notification
   */
  async sendWhatsApp(
    payload: WhatsAppPayload
  ): Promise<NotificationResult> {
    return this.whatsappProvider.send(payload)
  }

  /**
   * Send multi-channel notification
   */
  async sendMultiChannel(
    channels: ('email' | 'sms' | 'whatsapp')[],
    payload: NotificationPayload & EmailPayload & SMSPayload & WhatsAppPayload
  ): Promise<Record<string, NotificationResult>> {
    const results: Record<string, NotificationResult> = {}

    const promises = channels.map(async (channel) => {
      switch (channel) {
        case 'email':
          results.email = await this.sendEmail(payload)
          break
        case 'sms':
          results.sms = await this.sendSMS(payload)
          break
        case 'whatsapp':
          results.whatsapp = await this.sendWhatsApp(payload)
          break
      }
    })

    await Promise.all(promises)
    return results
  }

  /**
   * Send order notification based on business settings
   */
  async sendOrderNotification(
    businessSettings: {
      emailEnabled: boolean
      smsEnabled: boolean
      whatsappEnabled: boolean
    },
    payload: NotificationPayload & EmailPayload & SMSPayload & WhatsAppPayload
  ): Promise<Record<string, NotificationResult>> {
    const channels: ('email' | 'sms' | 'whatsapp')[] = []

    if (businessSettings.emailEnabled) channels.push('email')
    if (businessSettings.smsEnabled) channels.push('sms')
    if (businessSettings.whatsappEnabled) channels.push('whatsapp')

    return this.sendMultiChannel(channels, payload)
  }
}

/**
 * Notification Templates
 */
export class NotificationTemplates {
  static orderReceived(data: {
    customerName: string
    orderNumber: string
    businessName: string
  }): { subject: string; message: string; html?: string } {
    return {
      subject: `Order ${data.orderNumber} Received`,
      message: `Hi ${data.customerName}, your order ${data.orderNumber} has been received by ${data.businessName}. We'll start processing it shortly.`,
      html: `
        <h2>Order Received!</h2>
        <p>Hi ${data.customerName},</p>
        <p>Your order <strong>${data.orderNumber}</strong> has been received by ${data.businessName}.</p>
        <p>We'll start processing it shortly and keep you updated.</p>
      `,
    }
  }

  static orderStatusUpdate(data: {
    customerName: string
    orderNumber: string
    status: string
    notes?: string
  }): { subject: string; message: string; html?: string } {
    return {
      subject: `Order ${data.orderNumber} - ${data.status}`,
      message: `Hi ${data.customerName}, your order ${data.orderNumber} is now ${data.status}. ${data.notes || ''}`,
      html: `
        <h2>Order Status Update</h2>
        <p>Hi ${data.customerName},</p>
        <p>Your order <strong>${data.orderNumber}</strong> is now <strong>${data.status}</strong>.</p>
        ${data.notes ? `<p>${data.notes}</p>` : ''}
      `,
    }
  }

  static paymentReceived(data: {
    customerName: string
    orderNumber: string
    amount: string
  }): { subject: string; message: string; html?: string } {
    return {
      subject: `Payment Received for Order ${data.orderNumber}`,
      message: `Hi ${data.customerName}, we've received your payment of ${data.amount} for order ${data.orderNumber}. Thank you!`,
      html: `
        <h2>Payment Received</h2>
        <p>Hi ${data.customerName},</p>
        <p>We've received your payment of <strong>${data.amount}</strong> for order <strong>${data.orderNumber}</strong>.</p>
        <p>Thank you for your business!</p>
      `,
    }
  }

  static orderReady(data: {
    customerName: string
    orderNumber: string
    businessName: string
  }): { subject: string; message: string; html?: string } {
    return {
      subject: `Order ${data.orderNumber} is Ready!`,
      message: `Hi ${data.customerName}, your order ${data.orderNumber} is ready for pickup/delivery from ${data.businessName}.`,
      html: `
        <h2>Order Ready!</h2>
        <p>Hi ${data.customerName},</p>
        <p>Great news! Your order <strong>${data.orderNumber}</strong> is ready for pickup/delivery from ${data.businessName}.</p>
      `,
    }
  }
}

/**
 * Get notification service instance
 */
export function getNotificationService(): NotificationService {
  return new NotificationService()
}
