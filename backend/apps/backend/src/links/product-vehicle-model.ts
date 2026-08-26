import ProductModule from "@medusajs/medusa/product"
import VehicleModule from "../modules/vehicle"
import { defineLink } from "@medusajs/framework/utils"

export default defineLink(
  { linkable: ProductModule.linkable.product, isList: true },
  { linkable: VehicleModule.linkable.vehicleModel, isList: true }
)
