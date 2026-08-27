"use client"

import { useRouter, usePathname, useSearchParams } from "next/navigation"

export function SortSelect({ defaultValue }: { defaultValue: string }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  return (
    <select
      defaultValue={defaultValue}
      onChange={(e) => {
        const params = new URLSearchParams(searchParams.toString())
        params.set("sort", e.target.value)
        router.push(`${pathname}?${params.toString()}`)
      }}
      aria-label="Sort products"
      className="h-11 w-full rounded-md border border-border bg-white px-3 text-sm shadow-sm sm:w-auto"
    >
      <option value="featured">Featured</option>
      <option value="price_asc">Price: low to high</option>
      <option value="price_desc">Price: high to low</option>
    </select>
  )
}
