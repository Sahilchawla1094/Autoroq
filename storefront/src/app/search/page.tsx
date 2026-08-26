import Link from "next/link"
import { sdk } from "@/lib/medusa"
import type { StoreProduct } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { ProductCard } from "@/components/product-card"

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const region = await getRegion()

  const { products } = q
    ? await sdk.store.product.list({ q, region_id: region.id, limit: 24 })
    : { products: [] }

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        &larr; Home
      </Link>
      <h1 className="mt-2 font-display text-4xl">
        {q ? `Results for "${q}"` : "Search"}
      </h1>
      {q && (
        <p className="mt-1 text-sm text-muted-foreground">
          {products.length} {products.length === 1 ? "product" : "products"} found.
        </p>
      )}

      {q && products.length === 0 ? (
        <p className="mt-8 text-muted-foreground">
          No products matched your search. Try a different term.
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
