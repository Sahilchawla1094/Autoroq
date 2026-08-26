"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { placeOrder } from "@/lib/data/cart"

type RazorpaySessionData = {
  order_id: string
  key_id: string
  amount: number
  currency: string
}

type RazorpaySuccessResponse = {
  razorpay_payment_id: string
  razorpay_order_id: string
  razorpay_signature: string
}

declare global {
  interface Window {
    Razorpay: new (options: Record<string, unknown>) => {
      open: () => void
    }
  }
}

const CHECKOUT_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js"

function loadRazorpayScript(): Promise<void> {
  if (document.querySelector(`script[src="${CHECKOUT_SCRIPT_SRC}"]`)) {
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const script = document.createElement("script")
    script.src = CHECKOUT_SCRIPT_SRC
    script.onload = () => resolve()
    script.onerror = () => reject(new Error("Failed to load Razorpay checkout script"))
    document.body.appendChild(script)
  })
}

export function RazorpayCheckoutButton({
  session,
  customerName,
  customerEmail,
  customerPhone,
}: {
  session: RazorpaySessionData
  customerName: string
  customerEmail: string
  customerPhone: string
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handlePay() {
    setError(null)
    setLoading(true)

    try {
      await loadRazorpayScript()

      const razorpay = new window.Razorpay({
        key: session.key_id,
        order_id: session.order_id,
        amount: session.amount,
        currency: session.currency,
        name: "Autoroq",
        description: "Order payment",
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: { color: "#c6963b" },
        handler: async (_response: RazorpaySuccessResponse) => {
          // Payment succeeded on Razorpay's side. We don't trust or relay
          // razorpay_payment_id/signature from the client - placeOrder()
          // triggers authorizePayment, which independently re-queries
          // Razorpay's Orders API by order_id to confirm payment.
          await placeOrder()
        },
        modal: {
          ondismiss: () => setLoading(false),
        },
      })

      razorpay.open()
    } catch {
      setError("Could not start payment. Please try again.")
      setLoading(false)
    }
  }

  return (
    <div>
      <Button onClick={handlePay} disabled={loading} size="lg" className="w-full">
        {loading ? "Opening Razorpay..." : "Pay with Razorpay"}
      </Button>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </div>
  )
}
