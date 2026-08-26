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
    <main className="mx-auto max-w-4xl px-6 py-12">
      <h1 className="font-display text-3xl">Your cart</h1>

      {items.length === 0 ? (
        <div className="mt-8">
          <p className="text-muted-foreground">Your cart is empty.</p>
          <Link href="/" className="mt-4 inline-block">
            <Button variant="outline">Continue shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-6">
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
                className="flex items-center gap-4 border-b border-border pb-6"
              >
                <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md bg-muted ring-1 ring-border">
                  {item.thumbnail && (
                    <Image
                      src={item.thumbnail}
                      alt={item.product_title ?? item.title}
                      fill
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm">{item.product_title}</p>
                  <p className="text-sm text-muted-foreground">
                    {formatPrice(item.unit_price)} each
                  </p>
                </div>
                <form action={updateAction} className="flex items-center gap-2">
                  <Input
                    type="number"
                    name="quantity"
                    min={1}
                    defaultValue={item.quantity}
                    className="w-16"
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
                <p className="w-24 text-right font-display text-primary">
                  {formatPrice(item.subtotal ?? item.unit_price * item.quantity)}
                </p>
              </div>
            )
          })}

          <div className="flex items-center justify-between pt-4">
            <p className="text-muted-foreground">Subtotal</p>
            <p className="font-display text-xl text-primary">
              {formatPrice(cart?.subtotal ?? 0)}
            </p>
          </div>

          <Link href="/checkout">
            <Button size="lg" className="w-full">
              Proceed to checkout
            </Button>
          </Link>
        </div>
      )}
    </main>
  )
}
