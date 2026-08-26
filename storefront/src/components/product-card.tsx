import Link from "next/link"
import Image from "next/image"
import type { StoreProduct } from "@/lib/medusa"
import { formatPrice } from "@/lib/format"
import { Badge } from "@/components/ui/badge"

export function ProductCard({ product }: { product: StoreProduct }) {
  const variant = product.variants?.[0]
  const calculatedPrice = variant?.calculated_price?.calculated_amount
  const originalPrice = variant?.calculated_price?.original_amount
  const hasDiscount =
    typeof calculatedPrice === "number" &&
    typeof originalPrice === "number" &&
    originalPrice > calculatedPrice
  const discountPercent = hasDiscount
    ? Math.round(100 - (calculatedPrice / originalPrice) * 100)
    : 0
  const outOfStock =
    variant?.manage_inventory &&
    !variant?.allow_backorder &&
    typeof variant?.inventory_quantity === "number" &&
    variant.inventory_quantity <= 0

  return (
    <Link href={`/products/${product.handle}`} className="group block">
      <div className="relative aspect-square overflow-hidden rounded-md bg-muted ring-1 ring-border">
        {product.thumbnail && (
          <Image
            src={product.thumbnail}
            alt={product.title}
            fill
            className={`object-cover transition-transform group-hover:scale-105 ${outOfStock ? "opacity-50" : ""}`}
          />
        )}
        {outOfStock ? (
          <Badge className="absolute left-2 top-2" variant="secondary">
            Out of stock
          </Badge>
        ) : (
          hasDiscount && (
            <Badge className="absolute left-2 top-2 bg-primary text-primary-foreground">
              {discountPercent}% off
            </Badge>
          )
        )}
      </div>
      {product.collection?.title && (
        <p className="mt-2 text-xs uppercase tracking-wide text-muted-foreground">
          {product.collection.title}
        </p>
      )}
      <p className="text-sm">{product.title}</p>
      {typeof calculatedPrice === "number" && (
        <div className="flex items-baseline gap-2">
          <p className="text-sm text-primary">{formatPrice(calculatedPrice)}</p>
          {hasDiscount && (
            <p className="text-xs text-muted-foreground line-through">
              {formatPrice(originalPrice)}
            </p>
          )}
        </div>
      )}
    </Link>
  )
}
