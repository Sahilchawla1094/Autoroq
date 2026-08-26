import Link from "next/link"
import { sdk } from "@/lib/medusa"
import type { StoreProduct } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { listProductIdsForVehicleModel } from "@/lib/vehicle"
import { ProductCard } from "@/components/product-card"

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
          })
        ).products
      : []

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        &larr; Home
      </Link>
      <h1 className="mt-2 font-display text-4xl">Parts for your vehicle</h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {products.length} compatible {products.length === 1 ? "product" : "products"} found.
      </p>

      {products.length === 0 ? (
        <p className="mt-8 text-muted-foreground">
          No products are currently listed as compatible with this vehicle.
        </p>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-3 md:grid-cols-4">
          {products.map((product: StoreProduct) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </main>
  )
}
