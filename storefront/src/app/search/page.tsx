import Link from "next/link"
import { sdk } from "@/lib/medusa"
import type { StoreProduct } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { ProductCard } from "@/components/product-card"
import { PRODUCT_CARD_FIELDS } from "@/lib/product"

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const region = await getRegion()

  const { products } = q
    ? await sdk.store.product.list({
        q,
        region_id: region.id,
        limit: 24,
        fields: PRODUCT_CARD_FIELDS,
      })
    : { products: [] }

  return (
    <main className="container-page py-10">
      <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary">
        &larr; Home
      </Link>
      <div className="mt-3 rounded-md bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">
          Search
        </p>
        <h1 className="mt-1 font-display text-4xl">
          {q ? `Results for "${q}"` : "Search Autoroq"}
        </h1>
      {q && (
        <p className="mt-1 text-sm text-muted-foreground">
          {products.length} {products.length === 1 ? "product" : "products"} found.
        </p>
      )}
      </div>

      {q && products.length === 0 ? (
        <p className="mt-8 rounded-md border border-border bg-white p-8 text-muted-foreground">
          No products matched your search. Try a different term.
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
