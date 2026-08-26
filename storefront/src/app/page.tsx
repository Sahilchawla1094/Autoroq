import Link from "next/link"
import { sdk } from "@/lib/medusa"
import type { StoreProduct, StoreProductCategory, StoreCollection } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { listVehicleMakes } from "@/lib/vehicle"
import { VehicleSelector } from "@/components/vehicle-selector"
import { ProductCard } from "@/components/product-card"

const trustPoints = [
  { title: "Wide range", detail: "Parts and accessories across every category, for cars and bikes." },
  { title: "Genuine & curated", detail: "Every product vetted for fitment and quality before listing." },
  { title: "Free shipping over ₹499", detail: "Fast, tracked delivery across India." },
  { title: "Secure checkout", detail: "Razorpay-powered payments, encrypted end to end." },
]

const testimonials = [
  { name: "Rohan M.", location: "Pune", quote: "The vehicle fitment tool saved me from ordering the wrong brake pads twice. Exactly what I needed." },
  { name: "Ayesha K.", location: "Bengaluru", quote: "Ordered a dashcam and it showed up in two days, well packed. Checkout was painless." },
  { name: "Vikram S.", location: "Delhi", quote: "Good range of genuine brands at fair prices. My go-to now for bike gear." },
]

function isDiscounted(product: StoreProduct) {
  const variant = product.variants?.[0]
  const calculated = variant?.calculated_price?.calculated_amount
  const original = variant?.calculated_price?.original_amount
  return (
    typeof calculated === "number" &&
    typeof original === "number" &&
    original > calculated
  )
}

export default async function Home() {
  const region = await getRegion()

  const [{ product_categories }, { collections }, { products: allProducts }, makes] =
    await Promise.all([
      sdk.store.category.list({ limit: 20 }),
      sdk.store.collection.list({ limit: 20 }),
      sdk.store.product.list({
        limit: 100,
        region_id: region.id,
        fields: "*variants.calculated_price,+variants.inventory_quantity,*collection,*categories",
      }),
      listVehicleMakes(),
    ])

  const bestsellers = allProducts.filter(isDiscounted).slice(0, 8)

  type CategoryRail = { category: StoreProductCategory; products: StoreProduct[] }

  const categoryRails: CategoryRail[] = product_categories
    .map((category: StoreProductCategory) => ({
      category,
      products: allProducts
        .filter((p: StoreProduct) =>
          p.categories?.some((c: { id: string }) => c.id === category.id)
        )
        .slice(0, 4),
    }))
    .filter((rail: CategoryRail) => rail.products.length > 0)

  return (
    <main>
      <div className="mx-auto max-w-6xl px-6 py-12">
        <h1 className="font-display text-4xl">Autoroq</h1>
        <p className="mt-2 text-muted-foreground">
          Premium car &amp; motorcycle accessories — India.
        </p>

        <section className="mt-8">
          <h2 className="font-display text-lg">Find parts for your vehicle</h2>
          <div className="mt-4">
            <VehicleSelector makes={makes} />
          </div>
        </section>
      </div>

      <section className="border-y border-border bg-muted/40">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-6 py-8 sm:grid-cols-4">
          {trustPoints.map((point) => (
            <div key={point.title}>
              <p className="text-sm font-medium">{point.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">{point.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-6">
        <section className="mt-10">
          <h2 className="font-display text-lg">Shop by category</h2>
          <ul className="mt-4 flex flex-wrap gap-3">
            {product_categories.map((category: StoreProductCategory) => (
              <li key={category.id}>
                <Link
                  href={`/categories/${category.handle}`}
                  className="rounded-full border border-border px-4 py-2 text-sm transition-colors hover:border-primary"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {collections.length > 0 && (
          <section className="mt-10">
            <h2 className="font-display text-lg">Shop by brand</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {collections.map((brand: StoreCollection) => (
                <li key={brand.id}>
                  <Link
                    href={`/brands/${brand.handle}`}
                    className="rounded-md border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-foreground"
                  >
                    {brand.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {bestsellers.length > 0 && (
          <section className="mt-12">
            <h2 className="font-display text-lg">On sale now</h2>
            <div className="mt-4 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
              {bestsellers.map((product: StoreProduct) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        )}

        {categoryRails.map(({ category, products }: CategoryRail) => (
          <section key={category.id} className="mt-12">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg">{category.name}</h2>
              <Link
                href={`/categories/${category.handle}`}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                View all &rarr;
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
              {products.map((product: StoreProduct) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ))}

        <section className="mt-16">
          <h2 className="font-display text-lg">What customers say</h2>
          <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {testimonials.map((t) => (
              <blockquote key={t.name} className="rounded-md border border-border p-4">
                <p className="text-sm text-foreground/80">&ldquo;{t.quote}&rdquo;</p>
                <footer className="mt-3 text-xs text-muted-foreground">
                  {t.name}, {t.location}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        <section className="mt-16 mb-16 rounded-md border border-border p-8 text-center">
          <h2 className="font-display text-lg">Stay in the loop</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            New arrivals and offers, straight to your inbox.
          </p>
          <form className="mx-auto mt-4 flex max-w-sm gap-2">
            <input
              type="email"
              placeholder="you@example.com"
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
            >
              Subscribe
            </button>
          </form>
        </section>
      </div>
    </main>
  )
}
