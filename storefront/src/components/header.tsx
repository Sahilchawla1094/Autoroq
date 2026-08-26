import Link from "next/link"
import { retrieveCart } from "@/lib/data/cart"
import { sdk } from "@/lib/medusa"
import type { StoreCartLineItem, StoreProductCategory } from "@/lib/medusa"
import { Input } from "@/components/ui/input"

export async function Header() {
  const [cart, { product_categories }] = await Promise.all([
    retrieveCart(),
    sdk.store.category.list({ limit: 20 }),
  ])

  const itemCount =
    cart?.items?.reduce(
      (sum: number, item: StoreCartLineItem) => sum + item.quantity,
      0
    ) ?? 0

  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-6 py-4">
        <Link href="/" className="font-display text-xl">
          Autoroq
        </Link>

        <form
          action="/search"
          method="GET"
          className="order-3 w-full sm:order-none sm:flex-1"
        >
          <Input
            type="search"
            name="q"
            placeholder="Search parts, brands, vehicles..."
            className="w-full"
          />
        </form>

        <nav className="ml-auto flex items-center gap-6 text-sm">
          <Link href="/account" className="text-muted-foreground hover:text-foreground">
            Account
          </Link>
          <Link href="/cart" className="text-muted-foreground hover:text-foreground">
            Cart{itemCount > 0 ? ` (${itemCount})` : ""}
          </Link>
        </nav>
      </div>

      <div className="border-t border-border">
        <nav className="mx-auto flex max-w-6xl flex-wrap gap-x-5 gap-y-2 px-6 py-2 text-xs text-muted-foreground">
          {product_categories.map((category: StoreProductCategory) => (
            <Link
              key={category.id}
              href={`/categories/${category.handle}`}
              className="hover:text-foreground"
            >
              {category.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
