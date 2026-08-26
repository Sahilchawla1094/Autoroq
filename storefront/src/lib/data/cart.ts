"use server"

import { revalidatePath } from "next/cache"
import { redirect } from "next/navigation"
import { sdk } from "@/lib/medusa"
import { getRegion } from "@/lib/region"
import { getCartId, setCartId, removeCartId, getAuthHeaders } from "@/lib/data/cookies"

export async function retrieveCart() {
  const cartId = await getCartId()
  if (!cartId) return null

  const headers = await getAuthHeaders()
  try {
    const { cart } = await sdk.store.cart.retrieve(
      cartId,
      { fields: "+shipping_methods.name,+shipping_methods.amount" },
      headers
    )
    return cart
  } catch {
    return null
  }
}

export async function getOrCreateCart() {
  const existing = await retrieveCart()
  if (existing) return existing

  const region = await getRegion()
  const headers = await getAuthHeaders()
  const { cart } = await sdk.store.cart.create({ region_id: region.id }, {}, headers)
  await setCartId(cart.id)
  return cart
}

export async function addToCart({
  variantId,
  quantity,
}: {
  variantId: string
  quantity: number
}) {
  const cart = await getOrCreateCart()
  const headers = await getAuthHeaders()

  await sdk.store.cart.createLineItem(
    cart.id,
    { variant_id: variantId, quantity },
    {},
    headers
  )

  revalidatePath("/", "layout")
}

export async function updateLineItem({
  lineId,
  quantity,
}: {
  lineId: string
  quantity: number
}) {
  const cart = await retrieveCart()
  if (!cart) throw new Error("No cart found")
  const headers = await getAuthHeaders()

  await sdk.store.cart.updateLineItem(cart.id, lineId, { quantity }, {}, headers)
  revalidatePath("/cart")
}

export async function deleteLineItem(lineId: string) {
  const cart = await retrieveCart()
  if (!cart) throw new Error("No cart found")
  const headers = await getAuthHeaders()

  await sdk.store.cart.deleteLineItem(cart.id, lineId, headers)
  revalidatePath("/cart")
}

export async function setShippingAddress(data: {
  email: string
  firstName: string
  lastName: string
  address1: string
  city: string
  postalCode: string
  phone: string
}) {
  const cart = await getOrCreateCart()
  const headers = await getAuthHeaders()

  await sdk.store.cart.update(
    cart.id,
    {
      email: data.email,
      shipping_address: {
        first_name: data.firstName,
        last_name: data.lastName,
        address_1: data.address1,
        city: data.city,
        postal_code: data.postalCode,
        country_code: "in",
        phone: data.phone,
      },
    },
    {},
    headers
  )

  revalidatePath("/checkout")
}

export async function listShippingOptions() {
  const cart = await retrieveCart()
  if (!cart) return []
  const headers = await getAuthHeaders()

  const { shipping_options } = await sdk.store.fulfillment.listCartOptions(
    { cart_id: cart.id },
    headers
  )
  return shipping_options
}

export async function setShippingMethod(optionId: string) {
  const cart = await retrieveCart()
  if (!cart) throw new Error("No cart found")
  const headers = await getAuthHeaders()

  await sdk.store.cart.addShippingMethod(
    cart.id,
    { option_id: optionId },
    {},
    headers
  )
  revalidatePath("/checkout")
}

export async function initiatePayment() {
  const cart = await retrieveCart()
  if (!cart) throw new Error("No cart found")
  const headers = await getAuthHeaders()

  await sdk.store.payment.initiatePaymentSession(
    cart,
    { provider_id: "pp_razorpay_razorpay" },
    {},
    headers
  )
  revalidatePath("/checkout")
}

export async function placeOrder() {
  const cart = await retrieveCart()
  if (!cart) throw new Error("No cart found")
  const headers = await getAuthHeaders()

  const result = await sdk.store.cart.complete(cart.id, {}, headers)

  if (result.type === "order") {
    await removeCartId()
    redirect(`/order/confirmed/${result.order.id}`)
  }

  throw new Error(
    "error" in result && result.error?.message
      ? result.error.message
      : "Could not place order"
  )
}
