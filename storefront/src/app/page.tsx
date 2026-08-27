import Link from "next/link"
import {
  BadgeCheck,
  CarFront,
  ChevronRight,
  Headphones,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Truck,
} from "lucide-react"
import { sdk } from "@/lib/medusa"
import type {
  StoreCollection,
  StoreProduct,
  StoreProductCategory,
} from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { listVehicleMakes } from "@/lib/vehicle"
import { VehicleSelector } from "@/components/vehicle-selector"
import { ProductCard } from "@/components/product-card"
import { PRODUCT_CARD_FIELDS, isProductDiscounted } from "@/lib/product"

const confidenceItems = [
  {
    title: "Wide range",
    detail: "Car care, electronics, accessories, performance parts and bike gear.",
    icon: PackageCheck,
  },
  {
    title: "100% original",
    detail: "Curated products from brands Indian motorists already trust.",
    icon: BadgeCheck,
  },
  {
    title: "Verified fitment",
    detail: "Shop by vehicle model before you add parts to cart.",
    icon: ShieldCheck,
  },
  {
    title: "Free delivery",
    detail: "Tracked shipping across India on orders above ₹499.",
    icon: Truck,
  },
]

const categoryTiles = [
  { label: "Car Shampoo", query: "shampoo" },
  { label: "Dash Cameras", query: "dash" },
  { label: "Tyre Inflators", query: "inflator" },
  { label: "Phone Holders", query: "mount" },
  { label: "Engine Oils", query: "oil" },
  { label: "Helmets", query: "helmet" },
  { label: "Wheel Locks", query: "lock" },
  { label: "Riding Gloves", query: "gloves" },
]

const reviews = [
  {
    name: "Arjun Mehra",
    city: "Gurugram",
    quote:
      "Found the right dash camera for my Creta without digging through ten tabs. The fitment cues helped.",
  },
  {
    name: "Nisha Rao",
    city: "Bengaluru",
    quote:
      "The detailing products feel properly selected. Prices are clear, delivery was quick, and checkout was simple.",
  },
  {
    name: "Kabir Sethi",
    city: "Pune",
    quote:
      "Good mix of bike gear and car maintenance essentials. This feels built by people who know Indian garages.",
  },
]

type CategoryRail = {
  category: StoreProductCategory
  products: StoreProduct[]
}

function productsForCategory(
  products: StoreProduct[],
  category: StoreProductCategory
) {
  return products
    .filter((product) =>
      product.categories?.some((item: { id: string }) => item.id === category.id)
    )
    .slice(0, 4)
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
        fields: PRODUCT_CARD_FIELDS,
      }),
      listVehicleMakes(),
    ])

  const saleProducts = allProducts.filter(isProductDiscounted).slice(0, 8)
  const featuredProducts = allProducts.slice(0, 8)
  const categoryRails: CategoryRail[] = product_categories
    .map((category: StoreProductCategory) => ({
      category,
      products: productsForCategory(allProducts, category),
    }))
    .filter((rail: CategoryRail) => rail.products.length > 0)

  return (
    <main>
      <section
        className="bg-secondary bg-cover bg-center text-secondary-foreground"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(16,36,62,0.94), rgba(16,36,62,0.68), rgba(16,36,62,0.36)), url('https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1800&q=80')",
        }}
      >
        <div className="container-page grid items-center gap-8 py-8 sm:py-10 md:min-h-[520px] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 rounded-md bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              <Sparkles className="size-3.5 text-accent" />
              Launch sale live
            </p>
            <h1 className="mt-5 max-w-3xl break-words font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
              Car and bike accessories, sorted for Indian roads.
            </h1>
            <p className="mt-4 max-w-xl text-base text-white/80">
              Shop car care, electronics, performance parts, riding gear and
              maintenance essentials with brand-led browsing and vehicle fitment.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/search?q=car"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 min-[420px]:w-auto"
              >
                Shop accessories
              </Link>
              <Link
                href="/categories/car-care"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-md border border-white/25 bg-white/10 px-5 text-sm font-semibold text-white hover:bg-white/15 min-[420px]:w-auto"
              >
                Explore car care
              </Link>
            </div>
          </div>

          <div className="rounded-md bg-white/95 p-4 text-foreground shadow-2xl">
            <VehicleSelector makes={makes} />
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-md bg-muted p-3">
                <p className="font-display text-2xl text-primary">30</p>
                <p className="text-muted-foreground">seeded products</p>
              </div>
              <div className="rounded-md bg-muted p-3">
                <p className="font-display text-2xl text-primary">
                  {collections.length}
                </p>
                <p className="text-muted-foreground">trusted brands</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-white">
        <div className="container-page grid gap-4 py-5 sm:grid-cols-2 lg:grid-cols-4">
          {confidenceItems.map((item) => {
            const Icon = item.icon
            return (
              <div key={item.title} className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent text-primary">
                  <Icon className="size-5" />
                </span>
                <div>
                  <p className="font-semibold">{item.title}</p>
                  <p className="text-sm text-muted-foreground">{item.detail}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>

      <div className="container-page py-10">
        <section className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <div>
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Featured categories
                </p>
                <h2 className="section-title">Start with what you need today</h2>
              </div>
              <Link href="/search" className="hidden text-sm font-semibold text-primary sm:inline-flex">
                View all <ChevronRight className="size-4" />
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-4">
              {categoryTiles.map((item) => (
                <Link
                  key={item.label}
                  href={`/search?q=${item.query}`}
                  className="rounded-md border border-border bg-white p-4 text-sm font-semibold shadow-sm transition hover:border-primary hover:text-primary"
                >
                  <CarFront className="mb-3 size-5 text-primary" />
                  {item.label}
                </Link>
              ))}
            </div>
          </div>

          <aside className="rounded-md border border-border bg-white p-5 shadow-sm">
            <Headphones className="size-7 text-primary" />
            <h2 className="mt-3 font-display text-xl">Need help choosing?</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Compare product type, vehicle model, brand and budget before
              checkout. Autoroq is built for compatibility-first shopping.
            </p>
            <Link
              href="/search?q=fitment"
              className="mt-4 inline-flex text-sm font-semibold text-primary"
            >
              Search fitment parts <ChevronRight className="size-4" />
            </Link>
          </aside>
        </section>

        {collections.length > 0 && (
          <section className="mt-12">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                  Top brands
                </p>
                <h2 className="section-title">Browse by brand</h2>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
              {collections.slice(0, 10).map((brand: StoreCollection) => (
                <Link
                  key={brand.id}
                  href={`/brands/${brand.handle}`}
                  className="rounded-md border border-border bg-white px-4 py-5 text-center font-semibold shadow-sm transition hover:border-primary hover:text-primary"
                >
                  {brand.title}
                </Link>
              ))}
            </div>
          </section>
        )}

        <ProductRail
          title="On sale now"
          eyebrow="Price drops"
          products={saleProducts.length > 0 ? saleProducts : featuredProducts}
          href="/search?q=sale"
        />

        {categoryRails.map(({ category, products }: CategoryRail) => (
          <ProductRail
            key={category.id}
            title={category.name}
            eyebrow="Popular picks"
            products={products}
            href={`/categories/${category.handle}`}
          />
        ))}

        <section className="mt-14 rounded-md border border-border bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-wide text-primary">
                Customer notes
              </p>
              <h2 className="section-title">What motorists look for</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {reviews.map((review) => (
                <blockquote key={review.name} className="rounded-md bg-muted p-4">
                  <p className="text-sm text-foreground/80">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                  <footer className="mt-3 text-xs font-semibold text-muted-foreground">
                    {review.name}, {review.city}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-14 rounded-md bg-secondary p-6 text-secondary-foreground sm:p-8">
          <div className="grid gap-6 md:grid-cols-[1fr_minmax(280px,420px)] md:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-accent">
                Newsletter
              </p>
              <h2 className="font-display text-3xl">Offers, guides and new arrivals.</h2>
              <p className="mt-2 text-sm text-white/70">
                Get practical buying notes for car care, electronics and riding gear.
              </p>
            </div>
            <form className="flex flex-col gap-2 min-[460px]:flex-row">
              <input
                type="email"
                aria-label="Email address for newsletter"
                placeholder="Enter your email address"
                className="h-11 w-full rounded-md border border-white/20 bg-white px-3 text-sm text-foreground"
              />
              <button
                type="submit"
                className="h-11 rounded-md bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Submit
              </button>
            </form>
          </div>
        </section>

        <section className="mt-14 mb-12 text-sm leading-7 text-muted-foreground">
          <h2 className="font-display text-2xl text-foreground">
            Autoroq: a focused destination for car and bike accessories
          </h2>
          <p className="mt-3">
            Autoroq brings together car care, electronics, interior accessories,
            riding gear, maintenance tools and selected performance products for
            everyday Indian drivers and motorcycle owners. The storefront is
            organised around the way enthusiasts actually shop: by category,
            brand, price, stock status and vehicle compatibility.
          </p>
        </section>
      </div>
    </main>
  )
}

function ProductRail({
  title,
  eyebrow,
  products,
  href,
}: {
  title: string
  eyebrow: string
  products: StoreProduct[]
  href: string
}) {
  if (products.length === 0) return null

  return (
    <section className="mt-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            {eyebrow}
          </p>
          <h2 className="section-title">{title}</h2>
        </div>
        <Link href={href} className="inline-flex items-center text-sm font-semibold text-primary">
          View all <ChevronRight className="size-4" />
        </Link>
      </div>
      <div className="product-grid mt-5">
        {products.map((product: StoreProduct) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  )
}
