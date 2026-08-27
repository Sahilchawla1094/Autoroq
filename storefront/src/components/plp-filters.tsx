type BrandOption = { id: string; title: string }

export function PlpFilters({
  brands,
  selectedBrandIds,
  minPrice,
  maxPrice,
  inStockOnly,
  sort,
}: {
  brands: BrandOption[]
  selectedBrandIds: string[]
  minPrice?: string
  maxPrice?: string
  inStockOnly: boolean
  sort: string
}) {
  return (
    <form method="GET" className="rounded-md border border-border bg-white p-4 text-sm shadow-sm">
      <input type="hidden" name="sort" value={sort} />

      {brands.length > 0 && (
        <fieldset className="border-b border-border pb-5">
          <legend className="font-display text-base">Brand</legend>
          <div className="mt-3 space-y-2">
            {brands.map((brand) => (
              <label key={brand.id} className="flex min-h-8 items-center gap-2">
                <input
                  type="checkbox"
                  name="brand"
                  value={brand.id}
                  defaultChecked={selectedBrandIds.includes(brand.id)}
                  className="rounded border-border"
                />
                {brand.title}
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="border-b border-border py-5">
        <legend className="font-display text-base">Price (₹)</legend>
        <div className="mt-2 flex items-center gap-2">
          <input
            type="number"
            name="minPrice"
            aria-label="Minimum price"
            placeholder="Min"
            defaultValue={minPrice}
            min={0}
            className="h-10 w-full rounded-md border border-border bg-background px-2"
          />
          <span className="text-muted-foreground">to</span>
          <input
            type="number"
            name="maxPrice"
            aria-label="Maximum price"
            placeholder="Max"
            defaultValue={maxPrice}
            min={0}
            className="h-10 w-full rounded-md border border-border bg-background px-2"
          />
        </div>
      </fieldset>

      <fieldset className="py-5">
        <label className="flex min-h-8 items-center gap-2">
          <input
            type="checkbox"
            name="inStock"
            value="1"
            defaultChecked={inStockOnly}
            className="rounded border-border"
          />
          In stock only
        </label>
      </fieldset>

      <button
        type="submit"
        className="w-full rounded-md bg-secondary py-2.5 text-sm font-semibold text-secondary-foreground hover:bg-secondary/90"
      >
        Apply filters
      </button>
    </form>
  )
}
