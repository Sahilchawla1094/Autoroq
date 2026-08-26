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
    <form method="GET" className="space-y-6 text-sm">
      <input type="hidden" name="sort" value={sort} />

      {brands.length > 0 && (
        <fieldset>
          <legend className="font-medium">Brand</legend>
          <div className="mt-2 space-y-1.5">
            {brands.map((brand) => (
              <label key={brand.id} className="flex items-center gap-2">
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

      <fieldset>
        <legend className="font-medium">Price (₹)</legend>
        <div className="mt-2 flex items-center gap-2">
          <input
            type="number"
            name="minPrice"
            placeholder="Min"
            defaultValue={minPrice}
            min={0}
            className="w-full rounded-md border border-border bg-background px-2 py-1.5"
          />
          <span className="text-muted-foreground">&ndash;</span>
          <input
            type="number"
            name="maxPrice"
            placeholder="Max"
            defaultValue={maxPrice}
            min={0}
            className="w-full rounded-md border border-border bg-background px-2 py-1.5"
          />
        </div>
      </fieldset>

      <fieldset>
        <label className="flex items-center gap-2">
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
        className="w-full rounded-md border border-border py-2 text-sm hover:border-primary"
      >
        Apply filters
      </button>
    </form>
  )
}
