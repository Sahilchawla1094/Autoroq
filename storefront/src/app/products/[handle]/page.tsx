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
    fields: "*variants.calculated_price,+variants.inventory_quantity,*categories,*collection",
  })
  const product = products[0]

  if (!product) {
    notFound()
  }

  const variant = product.variants?.[0]
  const calculatedPrice = variant?.calculated_price?.calculated_amount
  const originalPrice = variant?.calculated_price?.original_amount
  const hasDiscount =
    typeof calculatedPrice === "number" &&
    typeof originalPrice === "number" &&
    originalPrice > calculatedPrice
  const outOfStock =
    variant?.manage_inventory &&
    !variant?.allow_backorder &&
    typeof variant?.inventory_quantity === "number" &&
    variant.inventory_quantity <= 0

  const category = product.categories?.[0]

  const [vehicleModels, relatedProducts] = await Promise.all([
    getCompatibleVehicles(product.id),
    category
      ? sdk.store.product.list({
          category_id: [category.id],
          region_id: region.id,
          limit: 5,
          fields: "*variants.calculated_price,*collection",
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
    <main className="mx-auto max-w-4xl px-6 py-12">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        &larr; Home
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-10 sm:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-md bg-muted ring-1 ring-border">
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

        <div>
          {product.collection?.title && (
            <Link
              href={`/brands/${product.collection.handle}`}
              className="text-xs uppercase tracking-wide text-muted-foreground hover:text-foreground"
            >
              {product.collection.title}
            </Link>
          )}
          <h1 className="mt-1 font-display text-3xl">{product.title}</h1>

          <div className="mt-2 flex items-baseline gap-3">
            {typeof calculatedPrice === "number" && (
              <p className="font-display text-xl text-primary">
                {formatPrice(calculatedPrice)}
              </p>
            )}
            {hasDiscount && (
              <p className="text-sm text-muted-foreground line-through">
                {formatPrice(originalPrice)}
              </p>
            )}
          </div>

          <p className="mt-2">
            {outOfStock ? (
              <Badge variant="secondary">Out of stock</Badge>
            ) : (
              <span className="text-sm text-muted-foreground">In stock</span>
            )}
          </p>

          <p className="mt-6 text-foreground/80">{product.description}</p>

          <form action={addAction} className="mt-8">
            <Button type="submit" size="lg" disabled={!variant?.id || outOfStock}>
              {outOfStock ? "Out of stock" : "Add to cart"}
            </Button>
          </form>

          {variant?.sku && (
            <p className="mt-6 text-xs text-muted-foreground">
              SKU: {variant.sku}
            </p>
          )}

          {metadataEntries.length > 0 && (
            <div className="mt-8">
              <h2 className="font-display text-sm">Specifications</h2>
              <dl className="mt-2 divide-y divide-border text-sm">
                {metadataEntries.map(([key, value]) => (
                  <div key={key} className="flex justify-between py-1.5">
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
        <section className="mt-16">
          <h2 className="font-display text-lg">Compatible vehicles</h2>
          <ul className="mt-4 flex flex-wrap gap-2 text-sm">
            {vehicleModels.map((v: VehicleModel) => (
              <li
                key={v.id}
                className="rounded-full border border-border px-3 py-1.5 text-muted-foreground"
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
          <h2 className="font-display text-lg">You may also like</h2>
          <div className="mt-4 grid grid-cols-2 gap-6 sm:grid-cols-4">
            {related.map((p: StoreProduct) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  )
}
