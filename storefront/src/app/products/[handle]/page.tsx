import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { sdk } from "@/lib/medusa"
import type { StoreProduct } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { formatPrice } from "@/lib/format"
import { addToCart } from "@/lib/data/cart"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ProductCard } from "@/components/product-card"
import {
  PRODUCT_CARD_FIELDS,
  getDiscountPercent,
  getOriginalPrice,
  getProductPrice,
  isProductDiscounted,
  isProductInStock,
} from "@/lib/product"

type VehicleModel = {
  id: string
  name: string
  slug: string
  year_start: number
  year_end: number | null
  make: { id: string; name: string }
}

async function getCompatibleVehicles(productId: string) {
  const backendUrl = process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
  const res = await fetch(`${backendUrl}/store/products/${productId}/vehicle-models`, {
    headers: {
      "x-publishable-api-key": process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || "",
    },
    cache: "no-store",
  })
  if (!res.ok) return []
  const { vehicle_models } = await res.json()
  return vehicle_models as VehicleModel[]
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ handle: string }>
}) {
  const { handle } = await params
  const region = await getRegion()

  const { products } = await sdk.store.product.list({
    handle,
    region_id: region.id,
    limit: 1,
    fields: PRODUCT_CARD_FIELDS,
  })
  const product = products[0]

  if (!product) {
    notFound()
  }

  const variant = product.variants?.[0]
  const calculatedPrice = getProductPrice(product)
  const originalPrice = getOriginalPrice(product)
  const hasDiscount = isProductDiscounted(product)
  const discountPercent = getDiscountPercent(product)
  const outOfStock = !isProductInStock(product)

  const category = product.categories?.[0]

  const [vehicleModels, relatedProducts] = await Promise.all([
    getCompatibleVehicles(product.id),
    category
      ? sdk.store.product.list({
          category_id: [category.id],
          region_id: region.id,
          limit: 5,
          fields: PRODUCT_CARD_FIELDS,
        })
      : Promise.resolve({ products: [] as StoreProduct[] }),
  ])

  const related = relatedProducts.products
    .filter((p: StoreProduct) => p.id !== product.id)
    .slice(0, 4)

  const metadataEntries = product.metadata
    ? Object.entries(product.metadata).filter(([, v]) => v != null)
    : []

  async function addAction() {
    "use server"
    if (!variant?.id) return
    await addToCart({ variantId: variant.id, quantity: 1 })
  }

  return (
    <main className="container-page py-10">
      <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary">
        &larr; Home
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_420px]">
        <div className="rounded-md border border-border bg-white p-4 shadow-sm">
          <div className="relative aspect-square overflow-hidden rounded-md bg-muted">
          {product.thumbnail && (
            <Image
              src={product.thumbnail}
              alt={product.title}
              fill
              className="object-cover"
              priority
            />
          )}
          </div>
        </div>

        <div className="rounded-md border border-border bg-white p-5 shadow-sm">
          {product.collection?.title && (
            <Link
              href={`/brands/${product.collection.handle}`}
              className="text-xs font-semibold uppercase tracking-wide text-primary hover:text-primary/80"
            >
              {product.collection.title}
            </Link>
          )}
          <h1 className="mt-2 break-words font-display text-3xl leading-tight sm:text-4xl">{product.title}</h1>

          <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-2">
            <p className="font-display text-2xl text-primary sm:text-3xl">
              {formatPrice(calculatedPrice)}
            </p>
            {hasDiscount && typeof originalPrice === "number" && (
              <p className="text-sm text-muted-foreground line-through">
                {formatPrice(originalPrice)}
              </p>
            )}
            {hasDiscount && (
              <Badge className="bg-accent text-accent-foreground">
                {discountPercent}% off
              </Badge>
            )}
          </div>

          <p className="mt-4">
            {outOfStock ? (
              <Badge variant="secondary">Out of stock</Badge>
            ) : (
              <span className="inline-flex rounded-md bg-green-50 px-2.5 py-1 text-sm font-semibold text-green-700">
                In stock and ready to dispatch
              </span>
            )}
          </p>

          <p className="mt-6 text-sm leading-7 text-muted-foreground">{product.description}</p>

          <form action={addAction} className="mt-8">
            <Button type="submit" size="lg" disabled={!variant?.id || outOfStock} className="h-12 w-full">
              {outOfStock ? "Out of stock" : "Add to cart"}
            </Button>
          </form>

          <div className="mt-5 grid grid-cols-1 gap-2 text-center text-xs text-muted-foreground min-[380px]:grid-cols-3">
            <div className="rounded-md bg-muted p-3">Secure payment</div>
            <div className="rounded-md bg-muted p-3">Fitment checked</div>
            <div className="rounded-md bg-muted p-3">India shipping</div>
          </div>

          {variant?.sku && (
            <p className="mt-6 text-xs text-muted-foreground">
              SKU: {variant.sku}
            </p>
          )}

          {metadataEntries.length > 0 && (
            <div className="mt-8 rounded-md border border-border p-4">
              <h2 className="font-display text-lg">Specifications</h2>
              <dl className="mt-2 divide-y divide-border text-sm">
                {metadataEntries.map(([key, value]) => (
                  <div key={key} className="grid gap-1 py-1.5 min-[420px]:grid-cols-[1fr_auto]">
                    <dt className="text-muted-foreground">{key}</dt>
                    <dd>{String(value)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      {vehicleModels.length > 0 && (
        <section className="mt-12 rounded-md border border-border bg-white p-5 shadow-sm">
          <h2 className="font-display text-2xl">Compatible vehicles</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Confirmed model links from the Autoroq fitment catalog.
          </p>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm">
            {vehicleModels.map((v: VehicleModel) => (
              <li
                key={v.id}
                className="rounded-full border border-border bg-muted px-3 py-1.5 text-muted-foreground"
              >
                {v.make.name} {v.name}
                {v.year_end ? ` (${v.year_start}–${v.year_end})` : ` (${v.year_start}+)`}
              </li>
            ))}
          </ul>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="section-title">You may also like</h2>
          <div className="mt-5 grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:grid-cols-4">
            {related.map((p: StoreProduct) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
