import { createCollectionsWorkflow } from "@medusajs/medusa/core-flows"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

const brands = [
  "3M",
  "Meguiar's",
  "Castrol",
  "Liqui Moly",
  "Bosch",
  "70mai",
  "Garmin",
  "Michelin",
  "Steelbird",
  "Stanley",
]

// Maps a product SKU to the brand (Collection) it belongs to.
const skuToBrand: Record<string, string> = {
  "AR-CC-SHMP-500": "Meguiar's",
  "AR-CC-WAX-250": "Meguiar's",
  "AR-CC-CLOTH-6": "Meguiar's",
  "AR-CC-DASH-300": "3M",
  "AR-CC-TYRE-500": "3M",

  "AR-PP-OIL-5W30": "Castrol",
  "AR-PP-FUEL-PET": "Liqui Moly",
  "AR-PP-FUEL-DSL": "Liqui Moly",
  "AR-PP-AIRFLT": "Bosch",
  "AR-PP-ECU-TUNE": "Bosch",

  "AR-SE-DASHCAM": "70mai",
  "AR-SE-REVCAM": "70mai",
  "AR-SE-PARKSNS": "Garmin",
  "AR-SE-TPMS": "Garmin",
  "AR-SE-GPS": "Garmin",

  "AR-CA-PHONEMNT": "Michelin",
  "AR-CA-WHLCVR": "Michelin",
  "AR-CA-BODYCVR": "Michelin",
  "AR-CA-SUNSHADE": "Michelin",
  "AR-CA-SEATCSHN": "Michelin",

  "AR-BG-HELMET": "Steelbird",
  "AR-BG-JACKET": "Steelbird",
  "AR-BG-GLOVES": "Steelbird",
  "AR-BG-SADDLEBG": "Steelbird",
  "AR-BG-COVER": "Steelbird",

  "AR-MT-INFLTR": "Stanley",
  "AR-MT-WHLLOCK": "Bosch",
  "AR-MT-COILOVER": "Bosch",
  "AR-MT-JMPSTRT": "Stanley",
  "AR-MT-TORQUE": "Stanley",
}

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "")
}

export default async function seedBrands({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const productModuleService = container.resolve(Modules.PRODUCT)

  logger.info("Creating brand collections...")
  const { result: createdCollections } = await createCollectionsWorkflow(
    container
  ).run({
    input: {
      collections: brands.map((name) => ({
        title: name,
        handle: slugify(name),
      })),
    },
  })
  const brandNameToId = Object.fromEntries(
    createdCollections.map((c) => [c.title, c.id])
  )

  logger.info("Assigning products to brands...")
  for (const [sku, brandName] of Object.entries(skuToBrand)) {
    const [product] = await productModuleService.listProducts({
      variants: { sku },
    })
    if (!product) {
      logger.warn(`No product found for SKU ${sku}, skipping.`)
      continue
    }
    await productModuleService.updateProducts(product.id, {
      collection_id: brandNameToId[brandName],
    })
  }

  logger.info("Finished seeding brands.")
}
