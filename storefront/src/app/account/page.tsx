import Link from "next/link"
import { redirect } from "next/navigation"
import { retrieveCustomer, logout } from "@/lib/data/customer"
import { getAuthHeaders } from "@/lib/data/cookies"
import { sdk } from "@/lib/medusa"
import type { StoreOrderSummary } from "@/lib/medusa"
import { formatPrice } from "@/lib/format"
import { Button } from "@/components/ui/button"

export default async function AccountPage() {
  const customer = await retrieveCustomer()

  if (!customer) {
    redirect("/account/login")
  }

  const headers = await getAuthHeaders()
  const { orders } = await sdk.store.order.list(
    { fields: "id,display_id,total,created_at" },
    headers
  )

  return (
    <main className="container-page py-10">
      <section className="mx-auto max-w-3xl rounded-md border border-border bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="break-words font-display text-3xl">
          Hello, {customer.first_name}
        </h1>
        <form action={logout}>
          <Button type="submit" variant="outline" size="sm" className="w-full sm:w-auto">
            Sign out
          </Button>
        </form>
      </div>

      <section className="mt-10">
        <h2 className="font-display text-lg">Order history</h2>
        {orders.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">
            You haven&apos;t placed any orders yet.
          </p>
        ) : (
          <div className="mt-4 space-y-2">
            {orders.map((order: StoreOrderSummary) => (
              <Link
                key={order.id}
                href={`/account/orders/${order.id}`}
                className="grid gap-2 rounded-md border border-border bg-muted/40 p-4 text-sm hover:border-primary min-[420px]:grid-cols-[1fr_auto] min-[420px]:items-center"
              >
                <span>Order #{order.display_id}</span>
                <span className="text-primary">
                  {formatPrice(order.total ?? 0)}
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
      </section>
    </main>
  )
}
