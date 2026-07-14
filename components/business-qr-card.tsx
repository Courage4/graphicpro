'use client'

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function BusinessQRCard({
  businessId,
  businessName,
}: {
  businessId: string
  businessName: string
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [url, setUrl] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const shopUrl = `${window.location.origin}/${businessId}`
    setUrl(shopUrl)
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, shopUrl, {
        width: 200,
        margin: 2,
        color: { dark: '#000000', light: '#ffffff' },
      })
    }
  }, [businessId])

  const copyLink = async () => {
    await navigator.clipboard.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const downloadQR = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `${businessName.replace(/\s+/g, '-').toLowerCase()}-qr.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return (
    <Card className="p-6 flex flex-col items-center gap-4">
      <div className="w-full flex items-center justify-between mb-1">
        <h2 className="text-lg font-semibold">🔗 Share Your Store</h2>
      </div>

      <p className="text-sm text-muted-foreground text-center w-full">
        Share this QR code or link so customers can visit your store and place orders.
      </p>

      {/* QR Code */}
      <div className="p-3 bg-white rounded-xl border shadow-sm">
        <canvas ref={canvasRef} />
      </div>

      {/* URL display */}
      <div className="w-full flex items-center gap-2 p-2 rounded-lg bg-muted border text-sm font-mono overflow-hidden">
        <span className="truncate flex-1 text-muted-foreground">{url}</span>
        <button
          onClick={copyLink}
          className="shrink-0 text-xs px-2 py-1 rounded bg-background border hover:bg-accent transition-colors"
        >
          {copied ? '✅ Copied' : '📋 Copy'}
        </button>
      </div>

      {/* Actions */}
      <div className="w-full grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={downloadQR} className="w-full">
          ⬇️ Download QR
        </Button>
        <Button
          size="sm"
          className="w-full bg-gradient-to-r from-primary to-accent"
          onClick={() => window.open(url, '_blank')}
        >
          👁️ Preview Store
        </Button>
      </div>
    </Card>
  )
}
