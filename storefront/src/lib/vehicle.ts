const BASE_URL =
  process.env.NEXT_PUBLIC_MEDUSA_BACKEND_URL || "http://localhost:9000"
const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_MEDUSA_PUBLISHABLE_KEY || ""

export type VehicleMake = {
  id: string
  name: string
  slug: string
}

export type VehicleModel = {
  id: string
  name: string
  slug: string
  year_start: number
  year_end: number | null
  make_id: string
}

async function vehicleFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { "x-publishable-api-key": PUBLISHABLE_KEY },
  })
  if (!res.ok) {
    throw new Error(`Vehicle API request failed: ${path}`)
  }
  return res.json()
}

export async function listVehicleMakes() {
  const { makes } = await vehicleFetch<{ makes: VehicleMake[] }>(
    "/store/vehicle-makes"
  )
  return makes
}

export async function listVehicleModels(makeId: string) {
  const { models } = await vehicleFetch<{ models: VehicleModel[] }>(
    `/store/vehicle-makes/${makeId}/models`
  )
  return models
}

export async function listProductIdsForVehicleModel(modelId: string) {
  const { product_ids } = await vehicleFetch<{ product_ids: string[] }>(
    `/store/vehicle-models/${modelId}/products`
  )
  return product_ids
}
