import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { VEHICLE_MODULE } from "../modules/vehicle"
import VehicleModuleService from "../modules/vehicle/service"

type MakeSeed = {
  name: string
  slug: string
  models: { name: string; slug: string; yearStart: number; yearEnd?: number }[]
}

const makes: MakeSeed[] = [
  {
    name: "Maruti Suzuki",
    slug: "maruti-suzuki",
    models: [
      { name: "Swift", slug: "swift", yearStart: 2018, yearEnd: 2023 },
      { name: "Swift", slug: "swift-2024", yearStart: 2024 },
      { name: "Baleno", slug: "baleno", yearStart: 2019 },
      { name: "WagonR", slug: "wagonr", yearStart: 2019 },
    ],
  },
  {
    name: "Hyundai",
    slug: "hyundai",
    models: [
      { name: "Creta", slug: "creta", yearStart: 2020 },
      { name: "i20", slug: "i20", yearStart: 2020 },
    ],
  },
  {
    name: "Tata",
    slug: "tata",
    models: [
      { name: "Nexon", slug: "nexon", yearStart: 2020 },
      { name: "Punch", slug: "punch", yearStart: 2021 },
    ],
  },
  {
    name: "Honda",
    slug: "honda",
    models: [
      { name: "City", slug: "city", yearStart: 2020 },
      { name: "Amaze", slug: "amaze", yearStart: 2018 },
      { name: "Activa", slug: "activa", yearStart: 2018 },
      { name: "Shine", slug: "shine", yearStart: 2019 },
    ],
  },
  {
    name: "Royal Enfield",
    slug: "royal-enfield",
    models: [
      { name: "Classic 350", slug: "classic-350", yearStart: 2021 },
      { name: "Himalayan", slug: "himalayan", yearStart: 2022 },
    ],
  },
  {
    name: "Bajaj",
    slug: "bajaj",
    models: [
      { name: "Pulsar", slug: "pulsar", yearStart: 2019 },
      { name: "Platina", slug: "platina", yearStart: 2019 },
    ],
  },
]

// Maps a product SKU prefix to vehicle model slugs it fits, for demo purposes.
const productFitments: Record<string, string[]> = {
  "AR-CC-SHMP-500": ["swift", "swift-2024", "baleno", "creta", "nexon"],
  "AR-CC-WAX-250": ["swift", "swift-2024", "baleno", "creta", "nexon", "city"],
  "AR-PP-OIL-5W30": ["swift", "swift-2024", "baleno", "wagonr", "i20", "amaze"],
  "AR-SE-DASHCAM": ["creta", "nexon", "punch", "city"],
  "AR-CA-WHLCVR": ["swift", "swift-2024", "baleno", "creta", "i20"],
  "AR-BG-HELMET": ["classic-350", "himalayan", "pulsar", "activa", "shine"],
  "AR-BG-GLOVES": ["classic-350", "himalayan", "pulsar", "activa", "shine"],
  "AR-MT-INFLTR": ["activa", "shine", "pulsar", "platina"],
}

export default async function seedVehicles({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const vehicleModuleService: VehicleModuleService =
    container.resolve(VEHICLE_MODULE)
  const productModuleService = container.resolve(Modules.PRODUCT)

  logger.info("Seeding vehicle makes & models...")

  const modelSlugToId: Record<string, string> = {}

  for (const make of makes) {
    const createdMake = await vehicleModuleService.createMakes({
      name: make.name,
      slug: make.slug,
    })

    for (const m of make.models) {
      const createdModel = await vehicleModuleService.createVehicleModels({
        name: m.name,
        slug: m.slug,
        year_start: m.yearStart,
        year_end: m.yearEnd ?? null,
        make_id: createdMake.id,
      })
      modelSlugToId[m.slug] = createdModel.id
    }
  }

  logger.info("Linking products to vehicle models...")

  for (const [skuPrefix, modelSlugs] of Object.entries(productFitments)) {
    const [product] = await productModuleService.listProducts({
      variants: { sku: skuPrefix },
    })
    if (!product) continue

    for (const slug of modelSlugs) {
      const modelId = modelSlugToId[slug]
      if (!modelId) continue

      await link.create({
        [Modules.PRODUCT]: { product_id: product.id },
        [VEHICLE_MODULE]: { vehicle_model_id: modelId },
      })
    }
  }

  logger.info("Finished seeding vehicles and fitments.")
}
