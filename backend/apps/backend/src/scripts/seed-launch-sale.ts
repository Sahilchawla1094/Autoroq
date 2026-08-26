import { createPriceListsWorkflow } from "@medusajs/medusa/core-flows"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"

// SKU -> discounted price in INR (major units). ~15-20% off the base price,
// spread across all 6 categories for visible variety on the homepage/PLPs.
const saleSkus: Record<string, number> = {
  "AR-CC-SHMP-500": 549,
  "AR-CC-WAX-250": 999,
  "AR-PP-OIL-5W30": 2399,
  "AR-PP-AIRFLT": 1599,
  "AR-SE-DASHCAM": 3799,
  "AR-SE-TPMS": 2999,
  "AR-CA-WHLCVR": 649,
  "AR-CA-BODYCVR": 1699,
  "AR-BG-HELMET": 2999,
  "AR-BG-GLOVES": 999,
  "AR-MT-INFLTR": 1699,
  "AR-MT-JMPSTRT": 3399,
}

export default async function seedLaunchSale({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const productModuleService = container.resolve(Modules.PRODUCT)

  logger.info("Resolving variants for launch sale...")
  const prices: {
    currency_code: string
    amount: number
    variant_id: string
  }[] = []

  for (const [sku, amount] of Object.entries(saleSkus)) {
    const [product] = await productModuleService.listProducts(
      { variants: { sku } },
      { relations: ["variants"] }
    )
    const variant = product?.variants?.[0]
    if (!variant) {
      logger.warn(`No variant found for SKU ${sku}, skipping.`)
      continue
    }
    prices.push({ currency_code: "inr", amount, variant_id: variant.id })
  }

  logger.info(`Creating "Launch Sale" price list with ${prices.length} prices...`)
  await createPriceListsWorkflow(container).run({
    input: {
      price_lists_data: [
        {
          title: "Launch Sale",
          description: "Introductory pricing on select Autoroq products.",
          status: "active",
          prices,
        },
      ],
    },
  })

  logger.info("Finished seeding launch sale.")
}
