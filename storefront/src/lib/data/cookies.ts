"use server"

import { cookies } from "next/headers"

const CART_COOKIE = "_autoroq_cart_id"
const AUTH_COOKIE = "_autoroq_jwt"

export async function getCartId() {
  const store = await cookies()
  return store.get(CART_COOKIE)?.value
}

export async function setCartId(cartId: string) {
  const store = await cookies()
  store.set(CART_COOKIE, cartId, {
    maxAge: 60 * 60 * 24 * 30,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })
}

export async function removeCartId() {
  const store = await cookies()
  store.delete(CART_COOKIE)
}

export async function getAuthToken() {
  const store = await cookies()
  return store.get(AUTH_COOKIE)?.value
}

export async function setAuthToken(token: string) {
  const store = await cookies()
  store.set(AUTH_COOKIE, token, {
    maxAge: 60 * 60 * 24 * 30,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  })
}

export async function removeAuthToken() {
  const store = await cookies()
  store.delete(AUTH_COOKIE)
}

export async function getAuthHeaders(): Promise<Record<string, string>> {
  const token = await getAuthToken()
  return token ? { authorization: `Bearer ${token}` } : {}
}
