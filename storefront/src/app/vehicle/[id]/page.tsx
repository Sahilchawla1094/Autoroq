import Link from "next/link"
import { sdk } from "@/lib/medusa"
import type { StoreProduct } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { listProductIdsForVehicleModel } from "@/lib/vehicle"
import { ProductCard } from "@/components/product-card"
import { PRODUCT_CARD_FIELDS } from "@/lib/product"

export default async function VehicleResultsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const region = await getRegion()

  const productIds = await listProductIdsForVehicleModel(id)

  const products =
    productIds.length > 0
      ? (
          await sdk.store.product.list({
            id: productIds,
            region_id: region.id,
            limit: 50,
            fields: PRODUCT_CARD_FIELDS,
          })
        ).products
      : []

  return (
    <main className="container-page py-10">
      <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary">
        &larr; Home
      </Link>
      <div className="mt-3 rounded-md bg-secondary px-5 py-6 text-secondary-foreground">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          Vehicle fitment
        </p>
        <h1 className="mt-1 font-display text-4xl">Parts for your vehicle</h1>
        <p className="mt-2 text-sm text-white/70">
          {products.length} compatible {products.length === 1 ? "product" : "products"} found.
        </p>
      </div>

      {products.length === 0 ? (
        <p className="mt-8 rounded-md border border-border bg-white p-8 text-muted-foreground">
          No products are currently listed as compatible with this vehicle.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {products.map((product: StoreProduct) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  )
}
