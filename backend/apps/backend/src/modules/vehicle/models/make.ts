import { model } from "@medusajs/framework/utils"
import VehicleModel from "./vehicle-model"

const Make = model.define("vehicle_make", {
  id: model.id().primaryKey(),
  name: model.text(),
  slug: model.text().unique(),
  models: model.hasMany(() => VehicleModel, { mappedBy: "make" }),
})

export default Make
