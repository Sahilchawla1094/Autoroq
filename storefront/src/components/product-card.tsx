import Link from "next/link"
import Image from "next/image"
import type { StoreProduct } from "@/lib/medusa"
import { formatPrice } from "@/lib/format"
import { Badge } from "@/components/ui/badge"
import {
  getDiscountPercent,
  getOriginalPrice,
  getProductPrice,
  isProductDiscounted,
  isProductInStock,
} from "@/lib/product"

export function ProductCard({ product }: { product: StoreProduct }) {
  const variant = product.variants?.[0]
  const calculatedPrice = getProductPrice(product)
  const originalPrice = getOriginalPrice(product)
  const hasDiscount = isProductDiscounted(product)
  const discountPercent = getDiscountPercent(product)
  const outOfStock = !isProductInStock(product)

  return (
    <Link
      href={`/products/${product.handle}`}
      className="group block min-w-0 overflow-hidden rounded-md border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden bg-muted">
        {product.thumbnail && (
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            className={`object-cover transition-transform group-hover:scale-105 ${outOfStock ? "opacity-50" : ""}`}
          />
        )}
        {outOfStock ? (
          <Badge className="absolute left-2 top-2 max-w-[calc(100%-1rem)] bg-secondary text-secondary-foreground" variant="secondary">
            Out of stock
          </Badge>
        ) : (
          hasDiscount && (
            <Badge className="absolute left-2 top-2 max-w-[calc(100%-1rem)] bg-primary text-primary-foreground shadow-sm">
              {discountPercent}% off
            </Badge>
          )
        )}
      </div>
      <div className="p-3">
        {product.collection?.title && (
          <p className="truncate text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {product.collection.title}
          </p>
        )}
        <p className="mt-1 min-h-10 break-words text-sm font-medium leading-snug text-foreground">
          {product.title}
        </p>
        <div className="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <p className="text-base font-bold text-primary">
            {formatPrice(calculatedPrice)}
          </p>
          {hasDiscount && typeof originalPrice === "number" && (
            <p className="text-xs text-muted-foreground line-through">
              {formatPrice(originalPrice)}
            </p>
          )}
        </div>
        {variant?.sku && (
          <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">
            SKU {variant.sku}
          </p>
        )}
      </div>
    </Link>
  )
}
