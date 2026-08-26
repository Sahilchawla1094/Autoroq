import Link from "next/link"
import { notFound } from "next/navigation"
import { sdk } from "@/lib/medusa"
import type { StoreOrderLineItem } from "@/lib/medusa"
import { getAuthHeaders } from "@/lib/data/cookies"
import { formatPrice } from "@/lib/format"
import { Button } from "@/components/ui/button"

export default async function OrderConfirmedPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const headers = await getAuthHeaders()

  const { order } = await sdk.store.order
    .retrieve(id, { fields: "*items,*shipping_address" }, headers)
    .catch(() => ({ order: null }))

  if (!order) {
    notFound()
  }

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <p className="text-sm text-primary">Order confirmed</p>
      <h1 className="mt-2 font-display text-3xl">
        Thank you, {order.shipping_address?.first_name}.
      </h1>
      <p className="mt-2 text-muted-foreground">
        Order #{order.display_id} has been placed successfully.
      </p>

      <div className="mt-8 space-y-4">
        {order.items?.map((item: StoreOrderLineItem) => (
          <div key={item.id} className="flex justify-between text-sm">
            <span>
              {item.product_title} &times; {item.quantity}
            </span>
            <span>{formatPrice(item.total ?? 0)}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-between border-t border-border pt-4 font-display text-lg text-primary">
        <span>Total</span>
        <span>{formatPrice(order.total ?? 0)}</span>
      </div>

      <Link href="/" className="mt-8 inline-block">
        <Button variant="outline">Continue shopping</Button>
      </Link>
    </main>
  )
}
