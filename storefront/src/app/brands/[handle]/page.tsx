import Link from "next/link"
import { notFound } from "next/navigation"
import { sdk } from "@/lib/medusa"
import type { StoreProduct } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { SortSelect } from "@/components/sort-select"
import { ProductCard } from "@/components/product-card"
import { PlpFilters } from "@/components/plp-filters"
import { PRODUCT_CARD_FIELDS, getProductPrice, isProductInStock } from "@/lib/product"

type SortOrder = "price_asc" | "price_desc" | "featured"

export default async function BrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>
  searchParams: Promise<{
    sort?: string
    minPrice?: string
    maxPrice?: string
    inStock?: string
  }>
}) {
  const { handle } = await params
  const { sort, minPrice, maxPrice, inStock } = await searchParams
  const sortOrder: SortOrder =
    sort === "price_asc" || sort === "price_desc" ? sort : "featured"
  const inStockOnly = inStock === "1"

  const region = await getRegion()

  const { collections } = await sdk.store.collection.list({ handle, limit: 1 })
  const brand = collections[0]

  if (!brand) {
    notFound()
  }

  const { products } = await sdk.store.product.list({
    collection_id: [brand.id],
    region_id: region.id,
    limit: 50,
    fields: PRODUCT_CARD_FIELDS,
  })

  const filteredProducts = products.filter((product: StoreProduct) => {
    const price = getProductPrice(product)
    if (minPrice && price < Number(minPrice)) return false
    if (maxPrice && price > Number(maxPrice)) return false
    if (inStockOnly && !isProductInStock(product)) return false
    return true
  })

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === "price_asc") return getProductPrice(a) - getProductPrice(b)
    if (sortOrder === "price_desc") return getProductPrice(b) - getProductPrice(a)
    return 0
  })

  return (
    <main className="container-page py-10">
      <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-primary">
        &larr; Home
      </Link>

      <div className="mt-3 rounded-md bg-secondary px-5 py-6 text-secondary-foreground">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          Brand store
        </p>
        <div className="mt-1 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="break-words font-display text-3xl sm:text-4xl">{brand.title}</h1>
            <p className="mt-2 text-sm text-white/70">
              Explore products from {brand.title}, sorted for Indian car and bike owners.
            </p>
          </div>
          <SortSelect defaultValue={sortOrder} />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[240px_1fr]">
        <aside>
          <PlpFilters
            brands={[]}
            selectedBrandIds={[]}
            minPrice={minPrice}
            maxPrice={maxPrice}
            inStockOnly={inStockOnly}
            sort={sortOrder}
          />
        </aside>

        <div>
          <div className="mb-4 rounded-md border border-border bg-white px-4 py-3 text-sm text-muted-foreground shadow-sm">
            {sortedProducts.length}{" "}
            {sortedProducts.length === 1 ? "product" : "products"} found
          </div>
          {sortedProducts.length === 0 ? (
            <div className="rounded-md border border-border bg-white p-8 text-sm text-muted-foreground">
              No products matched these filters. Try widening the price range.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 sm:grid-cols-3">
              {sortedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  )
}
