import Link from "next/link"
import Image from "next/image"
import { retrieveCart, updateLineItem, deleteLineItem } from "@/lib/data/cart"
import type { StoreCartLineItem } from "@/lib/medusa"
import { formatPrice } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default async function CartPage() {
  const cart = await retrieveCart()
  const items = cart?.items ?? []

  return (
    <main className="container-page py-10">
      <div className="rounded-md bg-secondary px-5 py-6 text-secondary-foreground">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          Cart
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl">Your cart</h1>
        <p className="mt-2 text-sm text-white/70">
          Review quantities before moving to secure Razorpay checkout.
        </p>
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-md border border-border bg-white p-8 shadow-sm">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Link href="/" className="mt-4 inline-block">
            <Button variant="outline">Continue shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {items.map((item: StoreCartLineItem) => {
            async function updateAction(formData: FormData) {
              "use server"
              const quantity = Number(formData.get("quantity"))
              if (quantity > 0) {
                await updateLineItem({ lineId: item.id, quantity })
              }
            }

            async function removeAction() {
              "use server"
              await deleteLineItem(item.id)
            }

            return (
              <div
                key={item.id}
                className="grid gap-4 rounded-md border border-border bg-white p-4 shadow-sm sm:grid-cols-[88px_1fr_auto]"
              >
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-muted">
                  {item.thumbnail && (
                    <Image
                      src={item.thumbnail}
                      alt={item.product_title ?? item.title}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
                <div>
                  <p className="font-medium">{item.product_title}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(item.unit_price)} each
                  </p>
                  <p className="mt-2 font-display text-lg text-primary sm:hidden">
                    {formatPrice(item.subtotal ?? item.unit_price * item.quantity)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <form action={updateAction} className="flex min-w-0 flex-wrap items-center gap-2">
                  <Input
                    type="number"
                    name="quantity"
                    min={1}
                    defaultValue={item.quantity}
                    className="w-20"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    Update
                  </Button>
                </form>
                  <form action={removeAction}>
                  <Button type="submit" variant="ghost" size="sm">
                    Remove
                  </Button>
                </form>
                  <p className="hidden w-24 text-right font-display text-lg text-primary sm:block">
                  {formatPrice(item.subtotal ?? item.unit_price * item.quantity)}
                </p>
                </div>
              </div>
            )
            })}
          </div>

          <aside className="h-fit rounded-md border border-border bg-white p-5 shadow-sm">
            <h2 className="font-display text-xl">Order summary</h2>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
              <p className="text-muted-foreground">Subtotal</p>
              <p className="font-display text-2xl text-primary">
                {formatPrice(cart?.subtotal ?? 0)}
              </p>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Shipping and payment are calculated during checkout.
            </p>
            <Link href="/checkout" className="mt-5 block">
              <Button size="lg" className="h-11 w-full">
                Proceed to checkout
              </Button>
            </Link>
          </aside>
        </div>
      )}
    </main>
  )
}
