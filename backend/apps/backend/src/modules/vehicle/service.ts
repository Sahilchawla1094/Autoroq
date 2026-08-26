import { MedusaService } from "@medusajs/framework/utils"
import Make from "./models/make"
import VehicleModel from "./models/vehicle-model"

class VehicleModuleService extends MedusaService({
  Make,
  VehicleModel,
}) {}

export default VehicleModuleService
