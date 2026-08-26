import { cache } from "react"
import { sdk, type StoreRegion } from "@/lib/medusa"

export const getRegion = cache(async () => {
  const { regions } = await sdk.store.region.list()
  const region =
    regions.find((r: StoreRegion) => r.currency_code === "inr") ?? regions[0]

  if (!region) {
    throw new Error("No region found. Has the Medusa backend been seeded?")
  }

  return region
})
