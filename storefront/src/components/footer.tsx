import Link from "next/link"
import { sdk } from "@/lib/medusa"
import type { StoreProductCategory, StoreCollection } from "@/lib/medusa"

export async function Footer() {
  const [{ product_categories }, { collections }] = await Promise.all([
    sdk.store.category.list({ limit: 20 }),
    sdk.store.collection.list({ limit: 20 }),
  ])

  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-6 py-12 sm:grid-cols-4">
        <div>
          <p className="font-display text-lg">Autoroq</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Premium car &amp; motorcycle accessories, India.
          </p>
        </div>

        <div>
          <p className="text-sm font-medium">Categories</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {product_categories.slice(0, 6).map((category: StoreProductCategory) => (
              <li key={category.id}>
                <Link href={`/categories/${category.handle}`} className="hover:text-foreground">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-medium">Brands</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            {collections.slice(0, 6).map((brand: StoreCollection) => (
              <li key={brand.id}>
                <Link href={`/brands/${brand.handle}`} className="hover:text-foreground">
                  {brand.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-medium">Support</p>
          <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
            <li><Link href="/account" className="hover:text-foreground">My account</Link></li>
            <li><Link href="/cart" className="hover:text-foreground">Cart</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-4 text-xs text-muted-foreground">
          &copy; {new Date().getFullYear()} Autoroq. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
