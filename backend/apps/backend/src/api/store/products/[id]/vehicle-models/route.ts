import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

export async function GET(
  req: MedusaRequest,
  res: MedusaResponse
): Promise<void> {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const { data } = await query.graph({
    entity: "product",
    fields: [
      "id",
      "vehicle_models.id",
      "vehicle_models.name",
      "vehicle_models.slug",
      "vehicle_models.year_start",
      "vehicle_models.year_end",
      "vehicle_models.make.id",
      "vehicle_models.make.name",
    ],
    filters: { id: req.params.id },
  })

  const vehicleModels = (data[0]?.vehicle_models ?? []).filter(
    (v): v is NonNullable<typeof v> => v != null
  )

  res.json({ vehicle_models: vehicleModels })
}
