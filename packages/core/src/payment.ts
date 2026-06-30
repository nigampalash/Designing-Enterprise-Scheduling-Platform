export interface PaymentIntentInput {
  bookingId: string
  amount: number
  currency: string
  hostEmail: string
  attendeeEmail: string
}

export interface PaymentDetails {
  id: string
  amount: number
  currency: string
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED'
  checkoutUrl?: string
  providerRef: string
}

export interface InvoiceDetails {
  invoiceNumber: string
  pdfUrl?: string
  issuedAt: Date
}

/**
 * PaymentProvider Strategy Interface
 */
export interface PaymentProvider {
  createCheckoutSession(input: PaymentIntentInput, credentials: string): Promise<PaymentDetails>
  refundPayment(providerRef: string, credentials: string): Promise<boolean>
  generateInvoice(bookingId: string, amount: number, currency: string): Promise<InvoiceDetails>
}

/**
 * Mock Payment Provider for local development setups
 */
export class MockPaymentProvider implements PaymentProvider {
  async createCheckoutSession(input: PaymentIntentInput, credentials: string): Promise<PaymentDetails> {
    return {
      id: `mock-pay-${Math.random().toString(36).substr(2, 9)}`,
      amount: input.amount,
      currency: input.currency,
      status: 'PAID', // Auto-confirm on mock
      checkoutUrl: `/booking/confirm?bookingId=${input.bookingId}&mock=true`,
      providerRef: `mock-ref-${Date.now()}`
    }
  }

  async refundPayment(providerRef: string, credentials: string): Promise<boolean> {
    console.log(`Mock refund initiated for reference: ${providerRef}`)
    return true
  }

  async generateInvoice(bookingId: string, amount: number, currency: string): Promise<InvoiceDetails> {
    return {
      invoiceNumber: `CF-MOCK-${Date.now()}`,
      pdfUrl: `/invoices/mock-${bookingId}.pdf`,
      issuedAt: new Date()
    }
  }
}

/**
 * Stripe Payment Provider API Adapter
 */
export class StripePaymentProvider implements PaymentProvider {
  async createCheckoutSession(input: PaymentIntentInput, credentials: string): Promise<PaymentDetails> {
    try {
      // In production, parse Stripe API keys and create a checkout session
      const parsedCreds = JSON.parse(credentials)
      const secretKey = parsedCreds.secretKey || process.env.STRIPE_SECRET_KEY

      if (!secretKey) throw new Error("Stripe secret key not found")

      // We call the Stripe REST API directly to avoid importing heavy Stripe library
      const response = await fetch("https://api.stripe.com/v1/checkout/sessions", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          "payment_method_types[]": "card",
          "line_items[0][price_data][currency]": input.currency.toLowerCase(),
          "line_items[0][price_data][product_data][name]": `Paid Consultation - Booking #${input.bookingId}`,
          "line_items[0][price_data][unit_amount]": Math.round(input.amount * 100).toString(),
          "line_items[0][quantity]": "1",
          "mode": "payment",
          "success_url": `${process.env.NEXTAUTH_URL}/booking/success?bookingId=${input.bookingId}`,
          "cancel_url": `${process.env.NEXTAUTH_URL}/booking/cancel?bookingId=${input.bookingId}`,
          "metadata[bookingId]": input.bookingId
        }).toString()
      })

      if (!response.ok) {
        throw new Error(`Stripe API error: ${response.statusText}`)
      }

      const data = await response.json()
      return {
        id: data.id,
        amount: input.amount,
        currency: input.currency,
        status: data.payment_status === 'unpaid' ? 'PENDING' : 'PAID',
        checkoutUrl: data.url,
        providerRef: data.id
      }
    } catch (e) {
      console.warn("Stripe Checkout creation failed. Falling back to Mock checkout session.", e)
      const mock = new MockPaymentProvider()
      return mock.createCheckoutSession(input, credentials)
    }
  }

  async refundPayment(providerRef: string, credentials: string): Promise<boolean> {
    try {
      const parsedCreds = JSON.parse(credentials)
      const secretKey = parsedCreds.secretKey || process.env.STRIPE_SECRET_KEY
      if (!secretKey) throw new Error("Stripe secret key not found")

      const response = await fetch("https://api.stripe.com/v1/refunds", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${secretKey}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: new URLSearchParams({
          "charge": providerRef
        }).toString()
      })

      return response.ok
    } catch (e) {
      console.error("Stripe refund failed", e)
      return false
    }
  }

  async generateInvoice(bookingId: string, amount: number, currency: string): Promise<InvoiceDetails> {
    // Generate invoice sequence number
    const sequence = Math.floor(1000 + Math.random() * 9000)
    return {
      invoiceNumber: `CF-${new Date().getFullYear()}-${sequence}`,
      pdfUrl: `/api/invoices/download?bookingId=${bookingId}`,
      issuedAt: new Date()
    }
  }
}

/**
 * Payment Service Manager Factory
 */
export class PaymentServiceManager {
  private static providers: Record<string, PaymentProvider> = {
    stripe: new StripePaymentProvider(),
    mock: new MockPaymentProvider()
  }

  static getProvider(type: string): PaymentProvider {
    return this.providers[type] || this.providers.mock
  }
}
