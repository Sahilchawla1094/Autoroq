import { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { VEHICLE_MODULE } from "../../../modules/vehicle"
import VehicleModuleService from "../../../modules/vehicle/service"

export async function GET(
  req: MedusaRequest,
  res: MedusaResponse
): Promise<void> {
  const vehicleModuleService: VehicleModuleService = req.scope.resolve(
    VEHICLE_MODULE
  )

  const makes = await vehicleModuleService.listMakes(
    {},
    { order: { name: "ASC" } }
  )

  res.json({ makes })
}
