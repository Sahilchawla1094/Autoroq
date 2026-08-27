import type { StoreProduct } from "@/lib/medusa"

export const PRODUCT_CARD_FIELDS =
  "*variants.calculated_price,+variants.inventory_quantity,*collection,*categories"

export function getProductPrice(product: StoreProduct) {
  return product.variants?.[0]?.calculated_price?.calculated_amount ?? 0
}

export function getOriginalPrice(product: StoreProduct) {
  return product.variants?.[0]?.calculated_price?.original_amount
}

export function isProductDiscounted(product: StoreProduct) {
  const price = getProductPrice(product)
  const original = getOriginalPrice(product)

  return typeof original === "number" && original > price
}

export function getDiscountPercent(product: StoreProduct) {
  const price = getProductPrice(product)
  const original = getOriginalPrice(product)

  if (typeof original !== "number" || original <= price) return 0
  return Math.round(100 - (price / original) * 100)
}

export function isProductInStock(product: StoreProduct) {
  const variant = product.variants?.[0]

  if (!variant) return true
  if (!variant.manage_inventory || variant.allow_backorder) return true

  return (variant.inventory_quantity ?? 0) > 0
}
