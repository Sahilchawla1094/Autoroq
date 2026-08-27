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
    <main className="container-page py-10">
      <section className="mx-auto max-w-3xl rounded-md border border-border bg-white p-5 shadow-sm sm:p-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">Order confirmed</p>
      <h1 className="mt-2 break-words font-display text-3xl sm:text-4xl">
        Thank you, {order.shipping_address?.first_name}.
      </h1>
      <p className="mt-2 text-muted-foreground">
        Order #{order.display_id} has been placed successfully.
      </p>

      <div className="mt-8 space-y-4">
        {order.items?.map((item: StoreOrderLineItem) => (
          <div key={item.id} className="grid gap-2 rounded-md bg-muted/50 p-3 text-sm min-[420px]:grid-cols-[1fr_auto]">
            <span className="break-words">
              {item.product_title} &times; {item.quantity}
            </span>
            <span className="font-semibold">{formatPrice(item.total ?? 0)}</span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex justify-between gap-4 border-t border-border pt-4 font-display text-lg text-primary">
        <span>Total</span>
        <span>{formatPrice(order.total ?? 0)}</span>
      </div>

      <Link href="/" className="mt-8 inline-block">
        <Button variant="outline">Continue shopping</Button>
      </Link>
      </section>
    </main>
  )
}
