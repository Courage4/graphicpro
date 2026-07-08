'use client'

import { useState } from 'react'
import { createBusiness } from '@/app/actions/business'
import { Button } from '@/components/ui/button'

export default function RegisterBusinessForm() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const formData = new FormData(e.currentTarget)

    try {
      await createBusiness({
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        businessType: formData.get('businessType') as string,
        phone: formData.get('phone') as string,
        description: formData.get('description') as string,
        country: formData.get('country') as string,
        city: formData.get('city') as string,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create business')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="p-4 bg-destructive/10 text-destructive rounded-lg text-sm">
          {error}
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-2">Business Name *</label>
        <input
          type="text"
          name="name"
          required
          className="w-full px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="My Design Studio"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Email *</label>
        <input
          type="email"
          name="email"
          required
          className="w-full px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="business@example.com"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Business Type *</label>
        <select
          name="businessType"
          required
          className="w-full px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
        >
          <option value="">Select a type</option>
          <option value="graphic-design">Graphic Design</option>
          <option value="printing">Printing Services</option>
          <option value="both">Both Design & Printing</option>
          <option value="other">Other</option>
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Phone</label>
        <input
          type="tel"
          name="phone"
          className="w-full px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="+1 (555) 000-0000"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">City</label>
        <input
          type="text"
          name="city"
          className="w-full px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="New York"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Country</label>
        <input
          type="text"
          name="country"
          className="w-full px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="United States"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Description</label>
        <textarea
          name="description"
          className="w-full px-3 py-2 border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Tell us about your business..."
          rows={3}
        />
      </div>

      <Button type="submit" disabled={loading} className="w-full">
        {loading ? 'Creating...' : 'Create Business'}
      </Button>
    </form>
  )
}
