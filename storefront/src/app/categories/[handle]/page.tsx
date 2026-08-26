import Link from "next/link"
import { notFound } from "next/navigation"
import { sdk } from "@/lib/medusa"
import type { StoreProduct, StoreCollection } from "@/lib/medusa"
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

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ handle: string }>
  searchParams: Promise<{
    sort?: string
    brand?: string | string[]
    minPrice?: string
    maxPrice?: string
    inStock?: string
  }>
}) {
  const { handle } = await params
  const { sort, brand, minPrice, maxPrice, inStock } = await searchParams
  const sortOrder: SortOrder =
    sort === "price_asc" || sort === "price_desc" ? sort : "featured"
  const selectedBrandIds = Array.isArray(brand) ? brand : brand ? [brand] : []
  const inStockOnly = inStock === "1"

  const region = await getRegion()

  const { product_categories } = await sdk.store.category.list({
    handle,
    limit: 1,
  })
  const category = product_categories[0]

  if (!category) {
    notFound()
  }

  const [{ products }, { collections: allBrands }] = await Promise.all([
    sdk.store.product.list({
      category_id: [category.id],
      region_id: region.id,
      limit: 50,
      fields: "*variants.calculated_price,+variants.inventory_quantity,*collection",
    }),
    sdk.store.collection.list({ limit: 50 }),
  ])

  const brandsInCategory = allBrands.filter((b: StoreCollection) =>
    products.some((p: StoreProduct) => p.collection?.id === b.id)
  )

  const filteredProducts = products.filter((product: StoreProduct) => {
    if (
      selectedBrandIds.length > 0 &&
      !selectedBrandIds.includes(product.collection?.id ?? "")
    ) {
      return false
    }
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
        &larr; All categories
      </Link>

      <div className="mt-2 flex items-center justify-between">
        <h1 className="font-display text-4xl">{category.name}</h1>
        <SortSelect defaultValue={sortOrder} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[200px_1fr]">
        <aside>
          <PlpFilters
            brands={brandsInCategory.map((b: StoreCollection) => ({ id: b.id, title: b.title }))}
            selectedBrandIds={selectedBrandIds}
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
