import { redirect } from "next/navigation"
import {
  retrieveCart,
  setShippingAddress,
  listShippingOptions,
  setShippingMethod,
  initiatePayment,
} from "@/lib/data/cart"
import type { StoreShippingOption, StorePaymentSession } from "@/lib/medusa"
import { formatPrice } from "@/lib/format"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { RazorpayCheckoutButton } from "@/components/razorpay-checkout-button"
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card"

export default async function CheckoutPage() {
  const cart = await retrieveCart()

  if (!cart || !cart.items || cart.items.length === 0) {
    redirect("/cart")
  }

  const hasAddress = Boolean(cart.shipping_address?.address_1 && cart.email)
  const hasShippingMethod = (cart.shipping_methods?.length ?? 0) > 0
  const hasPaymentSession = Boolean(
    cart.payment_collection?.payment_sessions?.length
  )
  const razorpaySession = cart.payment_collection?.payment_sessions?.find(
    (s: StorePaymentSession) => s.provider_id === "pp_razorpay_razorpay"
  )

  const shippingOptions = hasAddress ? await listShippingOptions() : []

  async function addressAction(formData: FormData) {
    "use server"
    await setShippingAddress({
      email: String(formData.get("email")),
      firstName: String(formData.get("firstName")),
      lastName: String(formData.get("lastName")),
      address1: String(formData.get("address1")),
      city: String(formData.get("city")),
      postalCode: String(formData.get("postalCode")),
      phone: String(formData.get("phone")),
    })
  }

  return (
    <main className="container-page py-10">
      <div className="mx-auto max-w-3xl rounded-md bg-secondary px-4 py-6 text-secondary-foreground sm:px-5">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          Secure checkout
        </p>
        <h1 className="mt-1 font-display text-3xl sm:text-4xl">Checkout</h1>
        <p className="mt-2 text-sm text-white/70">
          Address, shipping, Razorpay payment, and order confirmation.
        </p>
      </div>

      <div className="mx-auto mt-8 max-w-3xl space-y-6">
        <Card className="rounded-md bg-white">
          <CardHeader>
            <CardTitle className="font-display text-lg">
              1. Shipping address
            </CardTitle>
          </CardHeader>
          <CardContent>
            {hasAddress ? (
              <p className="text-sm text-muted-foreground">
                {cart.shipping_address?.first_name}{" "}
                {cart.shipping_address?.last_name},{" "}
                {cart.shipping_address?.address_1},{" "}
                {cart.shipping_address?.city} — {cart.email}
              </p>
            ) : (
              <form action={addressAction} className="space-y-3">
                <Input
                  name="email"
                  type="email"
                  placeholder="Email"
                  aria-label="Email"
                  required
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    name="firstName"
                    placeholder="First name"
                    aria-label="First name"
                    required
                  />
                  <Input
                    name="lastName"
                    placeholder="Last name"
                    aria-label="Last name"
                    required
                  />
                </div>
                <Input
                  name="address1"
                  placeholder="Address"
                  aria-label="Address"
                  required
                />
                <div className="grid gap-3 sm:grid-cols-2">
                  <Input name="city" placeholder="City" aria-label="City" required />
                  <Input
                    name="postalCode"
                    placeholder="Postal code"
                    aria-label="Postal code"
                    required
                  />
                </div>
                <Input name="phone" placeholder="Phone" aria-label="Phone" required />
                <Button type="submit">Save address</Button>
              </form>
            )}
          </CardContent>
        </Card>

        {hasAddress && (
          <Card className="rounded-md bg-white">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                2. Shipping method
              </CardTitle>
            </CardHeader>
            <CardContent>
              {hasShippingMethod ? (
                <p className="text-sm text-muted-foreground">
                  {cart.shipping_methods?.[0]?.name} —{" "}
                  {formatPrice(cart.shipping_methods?.[0]?.amount ?? 0)}
                </p>
              ) : (
                <div className="space-y-2">
                  {shippingOptions.map((option: StoreShippingOption) => {
                    async function selectAction() {
                      "use server"
                      await setShippingMethod(option.id)
                    }
                    return (
                      <form
                        action={selectAction}
                        key={option.id}
                        className="grid gap-3 rounded-md border border-border bg-muted/40 p-3 min-[420px]:grid-cols-[1fr_auto] min-[420px]:items-center"
                      >
                        <span className="text-sm">
                          {option.name} — {formatPrice(option.amount ?? 0)}
                        </span>
                        <Button type="submit" variant="secondary" size="sm">
                          Select
                        </Button>
                      </form>
                    )
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {hasAddress && hasShippingMethod && (
          <Card className="rounded-md bg-white">
            <CardHeader>
              <CardTitle className="font-display text-lg">
                3. Review &amp; pay
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-1 text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatPrice(cart.subtotal ?? 0)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{formatPrice(cart.shipping_total ?? 0)}</span>
                </div>
                <div className="flex justify-between font-display text-base text-primary">
                  <span>Total</span>
                  <span>{formatPrice(cart.total ?? 0)}</span>
                </div>
              </div>

              <div className="mt-4">
                {hasPaymentSession ? (
                  <RazorpayCheckoutButton
                    session={{
                      order_id: String(razorpaySession?.data?.order_id ?? ""),
                      key_id: String(razorpaySession?.data?.key_id ?? ""),
                      amount: Number(razorpaySession?.data?.amount ?? 0),
                      currency: String(razorpaySession?.data?.currency ?? "INR"),
                    }}
                    customerName={`${cart.shipping_address?.first_name ?? ""} ${
                      cart.shipping_address?.last_name ?? ""
                    }`.trim()}
                    customerEmail={cart.email ?? ""}
                    customerPhone={cart.shipping_address?.phone ?? ""}
                  />
                ) : (
                  <form action={initiatePayment}>
                    <Button type="submit" size="lg" className="h-12 w-full">
                      Continue to payment
                    </Button>
                  </form>
                )}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </main>
  )
}
