import { model } from "@medusajs/framework/utils"
import Make from "./make"

const VehicleModel = model.define("vehicle_model", {
  id: model.id().primaryKey(),
  name: model.text(),
  slug: model.text(),
  year_start: model.number(),
  year_end: model.number().nullable(),
  make: model.belongsTo(() => Make, { mappedBy: "models" }),
})

export default VehicleModel
