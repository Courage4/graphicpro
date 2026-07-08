/**
 * Paystack Payment Integration
 * Handles payment initialization, verification, and webhooks
 */

export interface PaystackInitializeData {
  email: string
  amount: number // in kobo (smallest currency unit)
  reference?: string
  callback_url?: string
  metadata?: Record<string, any>
  currency?: string
  channels?: string[]
}

export interface PaystackInitializeResponse {
  status: boolean
  message: string
  data: {
    authorization_url: string
    access_code: string
    reference: string
  }
}

export interface PaystackVerifyResponse {
  status: boolean
  message: string
  data: {
    id: number
    domain: string
    status: 'success' | 'failed' | 'abandoned'
    reference: string
    amount: number
    message: string
    gateway_response: string
    paid_at: string
    created_at: string
    channel: string
    currency: string
    ip_address: string
    metadata: Record<string, any>
    fees: number
    customer: {
      id: number
      first_name: string
      last_name: string
      email: string
      customer_code: string
      phone: string
    }
    authorization: {
      authorization_code: string
      bin: string
      last4: string
      exp_month: string
      exp_year: string
      channel: string
      card_type: string
      bank: string
      country_code: string
      brand: string
    }
  }
}

export class PaystackService {
  private apiKey: string
  private baseUrl: string = 'https://api.paystack.co'

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.PAYSTACK_SECRET_KEY || ''
    if (!this.apiKey) {
      throw new Error('Paystack API key not configured')
    }
  }

  /**
   * Initialize a payment transaction
   */
  async initializeTransaction(
    data: PaystackInitializeData
  ): Promise<PaystackInitializeResponse> {
    const response = await fetch(`${this.baseUrl}/transaction/initialize`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Payment initialization failed')
    }

    return response.json()
  }

  /**
   * Verify a transaction
   */
  async verifyTransaction(
    reference: string
  ): Promise<PaystackVerifyResponse> {
    const response = await fetch(
      `${this.baseUrl}/transaction/verify/${reference}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      }
    )

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Payment verification failed')
    }

    return response.json()
  }

  /**
   * Generate payment reference
   */
  static generateReference(prefix: string = 'PAY'): string {
    const timestamp = Date.now()
    const random = Math.random().toString(36).substring(2, 10).toUpperCase()
    return `${prefix}_${timestamp}_${random}`
  }

  /**
   * Convert amount to kobo (smallest unit)
   */
  static toKobo(amount: number): number {
    return Math.round(amount * 100)
  }

  /**
   * Convert kobo to major currency unit
   */
  static fromKobo(kobo: number): number {
    return kobo / 100
  }

  /**
   * Validate webhook signature
   */
  static validateWebhookSignature(
    payload: string,
    signature: string,
    secret?: string
  ): boolean {
    const crypto = require('crypto')
    const paystackSecret = secret || process.env.PAYSTACK_SECRET_KEY || ''

    const hash = crypto
      .createHmac('sha512', paystackSecret)
      .update(payload)
      .digest('hex')

    return hash === signature
  }

  /**
   * List transactions
   */
  async listTransactions(params?: {
    perPage?: number
    page?: number
    customer?: string
    status?: 'success' | 'failed' | 'abandoned'
    from?: string
    to?: string
  }): Promise<any> {
    const queryParams = new URLSearchParams()
    if (params?.perPage) queryParams.set('perPage', params.perPage.toString())
    if (params?.page) queryParams.set('page', params.page.toString())
    if (params?.customer) queryParams.set('customer', params.customer)
    if (params?.status) queryParams.set('status', params.status)
    if (params?.from) queryParams.set('from', params.from)
    if (params?.to) queryParams.set('to', params.to)

    const url = `${this.baseUrl}/transaction?${queryParams.toString()}`

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
      },
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Failed to list transactions')
    }

    return response.json()
  }

  /**
   * Create refund
   */
  async createRefund(data: {
    transaction: string | number
    amount?: number
    currency?: string
    customer_note?: string
    merchant_note?: string
  }): Promise<any> {
    const response = await fetch(`${this.baseUrl}/refund`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    })

    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.message || 'Refund creation failed')
    }

    return response.json()
  }

  /**
   * Get payment channels available for a business
   */
  static getDefaultChannels(): string[] {
    return ['card', 'bank', 'ussd', 'qr', 'mobile_money', 'bank_transfer']
  }

  /**
   * Format currency for display
   */
  static formatCurrency(
    amount: number,
    currency: string = 'GHC'
  ): string {
    const formatter = new Intl.NumberFormat('en-NG', {
      style: 'currency',
      currency: currency,
    })
    return formatter.format(amount)
  }
}

/**
 * Get Paystack service instance
 */
export function getPaystackService(): PaystackService {
  return new PaystackService()
}
