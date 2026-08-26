import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VEHICLE_MODULE } from "../../../../../modules/vehicle"
import VehicleModuleService from "../../../../../modules/vehicle/service"

export async function GET(
  req: MedusaRequest,
  res: MedusaResponse
): Promise<void> {
  const vehicleModuleService: VehicleModuleService = req.scope.resolve(
    VEHICLE_MODULE
  )

  const models = await vehicleModuleService.listVehicleModels(
    { make_id: req.params.id },
    { order: { year_start: "DESC" } }
  )

  res.json({ models })
}
