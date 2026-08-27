import Link from "next/link"
import { Search, ShoppingCart, UserRound, HelpCircle, Heart } from "lucide-react"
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
    <header className="sticky top-0 z-40 border-b border-border bg-white/95 shadow-sm backdrop-blur">
      <div className="bg-secondary text-secondary-foreground">
        <div className="container-page flex items-center justify-between py-2 text-xs">
          <p>India-wide delivery on curated car and bike accessories</p>
          <nav className="hidden items-center gap-4 sm:flex">
            <Link href="/account" className="inline-flex items-center gap-1 hover:text-accent">
              <UserRound className="size-3.5" />
              My Account
            </Link>
            <Link href="/account" className="inline-flex items-center gap-1 hover:text-accent">
              <HelpCircle className="size-3.5" />
              Help Center
            </Link>
            <span className="inline-flex items-center gap-1 text-white/75">
              <Heart className="size-3.5" />
              Wishlist
            </span>
          </nav>
        </div>
      </div>

      <div className="container-page flex flex-wrap items-center gap-4 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex size-10 items-center justify-center rounded-md bg-primary font-display text-xl text-primary-foreground">
            A
          </span>
          <span>
            <span className="block font-display text-2xl leading-none">Autoroq</span>
            <span className="block text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
              Automotive store
            </span>
          </span>
        </Link>

        <form
          action="/search"
          method="GET"
          className="order-3 w-full sm:order-none sm:flex-1"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              name="q"
              placeholder="Search by part name or vehicle accessory"
              className="h-11 rounded-md bg-white pl-10 text-sm shadow-inner"
            />
          </div>
        </form>

        <nav className="ml-auto flex items-center gap-4 text-sm font-medium">
          <Link href="/account" className="hidden text-muted-foreground hover:text-foreground sm:inline">
            Account
          </Link>
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-secondary-foreground hover:bg-secondary/90"
          >
            <ShoppingCart className="size-4" />
            Cart{itemCount > 0 ? ` (${itemCount})` : ""}
          </Link>
        </nav>
      </div>

      <div className="border-t border-border bg-muted/70">
        <nav className="container-page flex flex-wrap items-center gap-x-5 gap-y-2 py-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
          <Link href="/" className="text-primary hover:text-foreground">
            Categories
          </Link>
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
