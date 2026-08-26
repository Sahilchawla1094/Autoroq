import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export async function GET(
  req: MedusaRequest,
  res: MedusaResponse
): Promise<void> {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data } = await query.graph({
    entity: "vehicle_model",
    fields: ["id", "products.id"],
    filters: { id: req.params.id },
  })

  const productIds = (data[0]?.products ?? [])
    .filter((p): p is NonNullable<typeof p> => p != null)
    .map((p) => p.id)

  res.json({ product_ids: productIds })
}
