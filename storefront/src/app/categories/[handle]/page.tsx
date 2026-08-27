import Link from "next/link"
import { notFound } from "next/navigation"
import { sdk } from "@/lib/medusa"
import type { StoreProduct, StoreCollection } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { SortSelect } from "@/components/sort-select"
import { ProductCard } from "@/components/product-card"
import { PlpFilters } from "@/components/plp-filters"
import { PRODUCT_CARD_FIELDS, getProductPrice, isProductInStock } from "@/lib/product"

type SortOrder = "price_asc" | "price_desc" | "featured"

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
      fields: PRODUCT_CARD_FIELDS,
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
        &larr; All categories
      </Link>

      <div className="mt-3 rounded-md bg-secondary px-5 py-6 text-secondary-foreground">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          Category
        </p>
        <div className="mt-1 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="break-words font-display text-3xl sm:text-4xl">{category.name}</h1>
            <p className="mt-2 text-sm text-white/70">
              Browse compatible products, compare brands, and filter by budget.
            </p>
          </div>
          <SortSelect defaultValue={sortOrder} />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-[240px_1fr]">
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
          <div className="mb-4 flex items-center justify-between rounded-md border border-border bg-white px-4 py-3 shadow-sm">
            <p className="text-sm text-muted-foreground">
              {sortedProducts.length}{" "}
              {sortedProducts.length === 1 ? "product" : "products"} found
            </p>
          </div>
          {sortedProducts.length === 0 ? (
            <div className="rounded-md border border-border bg-white p-8 text-sm text-muted-foreground">
              No products matched these filters. Try widening the price range or clearing a brand.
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
