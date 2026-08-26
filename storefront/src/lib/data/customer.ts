"use server"

import { redirect } from "next/navigation"
import { sdk } from "@/lib/medusa"
import {
  getAuthHeaders,
  removeAuthToken,
  setAuthToken,
} from "@/lib/data/cookies"

export async function retrieveCustomer() {
  const headers = await getAuthHeaders()
  if (!headers.authorization) return null

  try {
    const { customer } = await sdk.store.customer.retrieve({}, headers)
    return customer
  } catch {
    return null
  }
}

export async function login(formData: FormData) {
  const email = String(formData.get("email"))
  const password = String(formData.get("password"))

  let token: string | undefined

  try {
    const result = await sdk.auth.login("customer", "emailpass", {
      email,
      password,
    })
    if (typeof result === "string") {
      token = result
    }
  } catch {
    // fall through to error redirect below
  }

  if (!token) {
    redirect("/account/login?error=invalid_credentials")
  }

  await setAuthToken(token)
  redirect("/account")
}

export async function signup(formData: FormData) {
  const email = String(formData.get("email"))
  const password = String(formData.get("password"))
  const firstName = String(formData.get("firstName"))
  const lastName = String(formData.get("lastName"))

  let loginToken: string | undefined

  try {
    const registerToken = await sdk.auth.register("customer", "emailpass", {
      email,
      password,
    })

    if (typeof registerToken === "string") {
      await sdk.store.customer.create(
        { email, first_name: firstName, last_name: lastName },
        {},
        { authorization: `Bearer ${registerToken}` }
      )

      const result = await sdk.auth.login("customer", "emailpass", {
        email,
        password,
      })
      if (typeof result === "string") {
        loginToken = result
      }
    }
  } catch {
    // fall through to error redirect below
  }

  if (!loginToken) {
    redirect("/account/register?error=signup_failed")
  }

  await setAuthToken(loginToken)
  redirect("/account")
}

export async function logout() {
  await removeAuthToken()
  redirect("/account/login")
}
