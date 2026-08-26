import VehicleModuleService from "./service"
import { Module } from "@medusajs/framework/utils"

export const VEHICLE_MODULE = "vehicle"

export default Module(VEHICLE_MODULE, {
  service: VehicleModuleService,
})
