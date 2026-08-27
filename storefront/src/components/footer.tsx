import Link from "next/link"
import { Mail, MapPin, ShieldCheck, Truck } from "lucide-react"
import { sdk } from "@/lib/medusa"
import type { StoreProductCategory, StoreCollection } from "@/lib/medusa"

export async function Footer() {
  const [{ product_categories }, { collections }] = await Promise.all([
    sdk.store.category.list({ limit: 20 }),
    sdk.store.collection.list({ limit: 20 }),
  ])

  return (
    <footer className="mt-auto border-t border-border bg-secondary text-secondary-foreground">
      <div className="container-page grid gap-4 py-6 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-md bg-white/10 p-4">
          <Truck className="size-5 text-accent" />
          <span className="text-sm">Free shipping above ₹499</span>
        </div>
        <div className="flex items-center gap-3 rounded-md bg-white/10 p-4">
          <ShieldCheck className="size-5 text-accent" />
          <span className="text-sm">Verified brands and fitments</span>
        </div>
        <div className="flex items-center gap-3 rounded-md bg-white/10 p-4">
          <Mail className="size-5 text-accent" />
          <span className="text-sm">Order updates over email</span>
        </div>
      </div>

      <div className="container-page grid grid-cols-1 gap-8 border-t border-white/10 py-10 min-[460px]:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-2xl">Autoroq</p>
          <p className="mt-2 text-sm text-white/70">
            Car care, accessories, electronics, performance parts, and bike gear for Indian roads.
          </p>
          <p className="mt-4 flex items-center gap-2 text-xs text-white/60">
            <MapPin className="size-3.5" />
            Built for India
          </p>
        </div>

        <div>
          <p className="text-sm font-medium">Categories</p>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            {product_categories.slice(0, 6).map((category: StoreProductCategory) => (
              <li key={category.id}>
                <Link href={`/categories/${category.handle}`} className="hover:text-white">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-medium">Brands</p>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            {collections.slice(0, 6).map((brand: StoreCollection) => (
              <li key={brand.id}>
                <Link href={`/brands/${brand.handle}`} className="hover:text-white">
                  {brand.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-medium">Support</p>
          <ul className="mt-3 space-y-2 text-sm text-white/70">
            <li><Link href="/account" className="hover:text-white">My account</Link></li>
            <li><Link href="/cart" className="hover:text-white">Cart</Link></li>
            <li><Link href="/search" className="hover:text-white">Search products</Link></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page py-4 text-xs text-white/55">
          &copy; {new Date().getFullYear()} Autoroq. All rights reserved.
        </div>
      </div>
    </footer>
  )
}
