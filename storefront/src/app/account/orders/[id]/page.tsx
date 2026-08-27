import Link from "next/link"
import { notFound } from "next/navigation"
import { sdk } from "@/lib/medusa"
import type { StoreOrderLineItem } from "@/lib/medusa"
import { getAuthHeaders } from "@/lib/data/cookies"
import { formatPrice } from "@/lib/format"

export default async function AccountOrderPage({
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
      <Link href="/account" className="text-sm font-medium text-muted-foreground hover:text-primary">
        &larr; Order history
      </Link>
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">Order #{order.display_id}</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        Placed on {new Date(order.created_at).toLocaleDateString("en-IN")}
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

      <div className="mt-6 flex justify-between border-t border-border pt-4 font-display text-lg text-primary">
        <span>Total</span>
        <span>{formatPrice(order.total ?? 0)}</span>
      </div>

      {order.shipping_address && (
        <div className="mt-8 rounded-md border border-border p-4 text-sm text-muted-foreground">
          <p className="text-foreground">Shipping address</p>
          <p>
            {order.shipping_address.first_name}{" "}
            {order.shipping_address.last_name}
          </p>
          <p>{order.shipping_address.address_1}</p>
          <p>
            {order.shipping_address.city}, {order.shipping_address.postal_code}
          </p>
        </div>
      )}
      </section>
    </main>
  )
}
