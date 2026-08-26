import Medusa from "@medusajs/js-sdk"

export const sdk = new Medusa({
  baseUrl: process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000",
  publishableKey: process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY,
})

export type StoreRegion = Awaited<
  ReturnType<typeof sdk.store.region.list>
>["regions"][number]

export type StoreProduct = Awaited<
  ReturnType<typeof sdk.store.product.list>
>["products"][number]

export type StoreProductCategory = Awaited<
  ReturnType<typeof sdk.store.category.list>
>["product_categories"][number]

export type StoreCollection = Awaited<
  ReturnType<typeof sdk.store.collection.list>
>["collections"][number]

export type StoreCart = NonNullable<
  Awaited<ReturnType<typeof sdk.store.cart.retrieve>>
>["cart"]

export type StoreCartLineItem = StoreCart["items"][number]

export type StorePaymentSession = NonNullable<
  NonNullable<StoreCart["payment_collection"]>["payment_sessions"]
>[number]

export type StoreShippingOption = Awaited<
  ReturnType<typeof sdk.store.fulfillment.listCartOptions>
>["shipping_options"][number]

export type StoreOrder = Awaited<
  ReturnType<typeof sdk.store.order.retrieve>
>["order"]

export type StoreOrderLineItem = NonNullable<StoreOrder["items"]>[number]

export type StoreOrderSummary = Awaited<
  ReturnType<typeof sdk.store.order.list>
>["orders"][number]
