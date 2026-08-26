import Link from "next/link"
import { notFound } from "next/navigation"
import { sdk } from "@/lib/medusa"
import type { StoreProduct } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { SortSelect } from "@/components/sort-select"
import { ProductCard } from "@/components/product-card"
import { PlpFilters } from "@/components/plp-filters"

type SortOrder = "price_asc" | "price_desc" | "featured"

function getPrice(product: StoreProduct) {
  return product.variants?.[0]?.calculated_price?.calculated_amount ?? 0
}

function isInStock(product: StoreProduct) {
  const variant = product.variants?.[0]
  if (!variant) return true
  if (!variant.manage_inventory || variant.allow_backorder) return true
  return (variant.inventory_quantity ?? 0) > 0
}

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
    fields: "*variants.calculated_price,+variants.inventory_quantity,*collection",
  })

  const filteredProducts = products.filter((product: StoreProduct) => {
    const price = getPrice(product) / 100
    if (minPrice && price < Number(minPrice)) return false
    if (maxPrice && price > Number(maxPrice)) return false
    if (inStockOnly && !isInStock(product)) return false
    return true
  })

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortOrder === "price_asc") return getPrice(a) - getPrice(b)
    if (sortOrder === "price_desc") return getPrice(b) - getPrice(a)
    return 0
  })

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <Link href="/" className="text-sm text-muted-foreground hover:underline">
        &larr; Home
      </Link>

      <div className="mt-2 flex items-center justify-between">
        <h1 className="font-display text-4xl">{brand.title}</h1>
        <SortSelect defaultValue={sortOrder} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[200px_1fr]">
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
          <p className="text-sm text-muted-foreground">
            {sortedProducts.length}{" "}
            {sortedProducts.length === 1 ? "product" : "products"}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-6 sm:grid-cols-3">
            {sortedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
