import {
  createInventoryLevelsWorkflow,
  createProductCategoriesWorkflow,
  createProductsWorkflow,
} from "@medusajs/medusa/core-flows"
import { ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"

type SeedProduct = {
  title: string
  category: string
  description: string
  sku: string
  price: number
  imageSeed: string
}

const categories = [
  "Car Care",
  "Performance Parts",
  "Safety & Electronics",
  "Car Accessories",
  "Bike Gear",
  "Maintenance",
]

const products: SeedProduct[] = [
  // Car Care
  { title: "Ceramic Car Shampoo 500ml", category: "Car Care", description: "pH-balanced ceramic-infused shampoo that cleans without stripping wax protection.", sku: "AR-CC-SHMP-500", price: 649, imageSeed: "car-shampoo" },
  { title: "Premium Carnauba Wax 250g", category: "Car Care", description: "Deep-gloss carnauba paste wax for long-lasting shine and water beading.", sku: "AR-CC-WAX-250", price: 1199, imageSeed: "carnauba-wax" },
  { title: "Microfiber Cloth Pack (Set of 6)", category: "Car Care", description: "Ultra-plush, scratch-free microfiber cloths for drying and detailing.", sku: "AR-CC-CLOTH-6", price: 499, imageSeed: "microfiber-cloth" },
  { title: "Dashboard & Interior Polish 300ml", category: "Car Care", description: "Anti-static UV protectant that restores shine to dashboards and trim.", sku: "AR-CC-DASH-300", price: 399, imageSeed: "dashboard-polish" },
  { title: "Tyre Shine Gel 500ml", category: "Car Care", description: "Long-lasting gel formula for a deep, non-greasy tyre shine.", sku: "AR-CC-TYRE-500", price: 349, imageSeed: "tyre-shine" },

  // Performance Parts
  { title: "Fully Synthetic Engine Oil 5W-30 (4L)", category: "Performance Parts", description: "API SN-rated fully synthetic engine oil for improved efficiency and protection.", sku: "AR-PP-OIL-5W30", price: 2799, imageSeed: "engine-oil" },
  { title: "Petrol Fuel System Cleaner 300ml", category: "Performance Parts", description: "Removes carbon deposits from injectors and intake valves for smoother performance.", sku: "AR-PP-FUEL-PET", price: 599, imageSeed: "fuel-cleaner" },
  { title: "Diesel Injector Cleaner Additive", category: "Performance Parts", description: "Restores injector spray pattern and reduces smoke on diesel engines.", sku: "AR-PP-FUEL-DSL", price: 649, imageSeed: "diesel-additive" },
  { title: "High-Flow Performance Air Filter", category: "Performance Parts", description: "Washable, reusable air filter engineered for increased airflow.", sku: "AR-PP-AIRFLT", price: 1899, imageSeed: "air-filter" },
  { title: "ECU Performance Chip Tuner", category: "Performance Parts", description: "Plug-and-play piggyback tuner for optimized throttle response and power delivery.", sku: "AR-PP-ECU-TUNE", price: 8999, imageSeed: "ecu-tuner" },

  // Safety & Electronics
  { title: "Full HD Dash Camera with Night Vision", category: "Safety & Electronics", description: "1080p front dash cam with loop recording and low-light performance.", sku: "AR-SE-DASHCAM", price: 4499, imageSeed: "dash-camera" },
  { title: "Wireless Reverse Parking Camera", category: "Safety & Electronics", description: "Waterproof rear-view camera with wireless transmission to an in-cabin display.", sku: "AR-SE-REVCAM", price: 2299, imageSeed: "reverse-camera" },
  { title: "Ultrasonic Parking Sensor Kit (4 Sensors)", category: "Safety & Electronics", description: "Rear parking sensor kit with audible distance alerts.", sku: "AR-SE-PARKSNS", price: 1799, imageSeed: "parking-sensor" },
  { title: "Tyre Pressure Monitoring System (TPMS)", category: "Safety & Electronics", description: "Solar-powered wireless TPMS with real-time pressure and temperature alerts.", sku: "AR-SE-TPMS", price: 3499, imageSeed: "tpms" },
  { title: "GPS Vehicle Tracker", category: "Safety & Electronics", description: "Real-time GPS tracking with geofencing and mobile app alerts.", sku: "AR-SE-GPS", price: 2999, imageSeed: "gps-tracker" },

  // Car Accessories
  { title: "Magnetic Dashboard Phone Mount", category: "Car Accessories", description: "Strong magnetic mount with 360-degree rotation for one-handed use.", sku: "AR-CA-PHONEMNT", price: 599, imageSeed: "phone-mount" },
  { title: "Leather Steering Wheel Cover", category: "Car Accessories", description: "Hand-stitched genuine leather cover for improved grip and comfort.", sku: "AR-CA-WHLCVR", price: 799, imageSeed: "steering-cover" },
  { title: "All-Weather Car Body Cover", category: "Car Accessories", description: "UV-resistant, waterproof body cover with elastic hem for a snug fit.", sku: "AR-CA-BODYCVR", price: 1999, imageSeed: "car-cover" },
  { title: "Windshield Sunshade (Foldable)", category: "Car Accessories", description: "Reflective foldable sunshade that keeps cabin temperatures down.", sku: "AR-CA-SUNSHADE", price: 449, imageSeed: "sunshade" },
  { title: "Premium Seat Cushion Set", category: "Car Accessories", description: "Memory foam seat cushions for improved posture on long drives.", sku: "AR-CA-SEATCSHN", price: 1299, imageSeed: "seat-cushion" },

  // Bike Gear
  { title: "Full-Face Helmet with Visor", category: "Bike Gear", description: "ISI-certified full-face helmet with anti-fog, scratch-resistant visor.", sku: "AR-BG-HELMET", price: 3499, imageSeed: "helmet" },
  { title: "Riding Jacket with Armor Protection", category: "Bike Gear", description: "All-season riding jacket with CE-rated shoulder and elbow armor.", sku: "AR-BG-JACKET", price: 4999, imageSeed: "riding-jacket" },
  { title: "Reinforced Riding Gloves", category: "Bike Gear", description: "Knuckle-protected riding gloves with touchscreen-compatible fingertips.", sku: "AR-BG-GLOVES", price: 1199, imageSeed: "riding-gloves" },
  { title: "Waterproof Saddlebags (Pair)", category: "Bike Gear", description: "Rugged, waterproof saddlebags with reflective piping for touring.", sku: "AR-BG-SADDLEBG", price: 2799, imageSeed: "saddlebags" },
  { title: "Bike Cover (All-Season)", category: "Bike Gear", description: "Heavy-duty all-season cover with wind-strap and lock eyelet.", sku: "AR-BG-COVER", price: 899, imageSeed: "bike-cover" },

  // Maintenance
  { title: "Digital Tyre Inflator & Pump", category: "Maintenance", description: "Portable 12V digital tyre inflator with auto shut-off and LED light.", sku: "AR-MT-INFLTR", price: 1999, imageSeed: "tyre-inflator" },
  { title: "Anti-Theft Wheel Lock Set", category: "Maintenance", description: "Hardened steel locking wheel nuts with a unique-pattern removal key.", sku: "AR-MT-WHLLOCK", price: 1399, imageSeed: "wheel-lock" },
  { title: "Adjustable Coilover Suspension Kit", category: "Maintenance", description: "Height and damping adjustable coilover kit for improved handling.", sku: "AR-MT-COILOVER", price: 12999, imageSeed: "coilover" },
  { title: "Car Battery Jump Starter", category: "Maintenance", description: "Compact lithium jump starter with USB power bank and LED torch.", sku: "AR-MT-JMPSTRT", price: 3999, imageSeed: "jump-starter" },
  { title: "Professional Torque Wrench Set", category: "Maintenance", description: "Calibrated click-type torque wrench set for precise fastener tightening.", sku: "AR-MT-TORQUE", price: 1599, imageSeed: "torque-wrench" },
]

function placeholderImage(seed: string) {
  return `https://placehold.co/1000x1000/1a1a1a/e8e6df?text=${encodeURIComponent(
    seed.replace(/-/g, " ")
  )}`
}

export default async function seedAutoroqCatalog({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const storeModuleService = container.resolve(Modules.STORE)

  const [store] = await storeModuleService.listStores()

  const { data: stockLocations } = await query.graph({
    entity: "stock_location",
    fields: ["id"],
  })
  const stockLocationId = stockLocations[0].id

  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
    filters: { type: "default" },
  })
  const shippingProfileId = shippingProfiles[0].id

  logger.info("Creating Autoroq product categories...")
  const { result: createdCategories } = await createProductCategoriesWorkflow(
    container
  ).run({
    input: {
      product_categories: categories.map((name) => ({
        name,
        is_active: true,
      })),
    },
  })
  const categoryIdByName = Object.fromEntries(
    createdCategories.map((c) => [c.name, c.id])
  )

  logger.info(`Creating ${products.length} Autoroq products...`)
  await createProductsWorkflow(container).run({
    input: {
      products: products.map((p) => ({
        title: p.title,
        description: p.description,
        status: ProductStatus.PUBLISHED,
        category_ids: [categoryIdByName[p.category]],
        shipping_profile_id: shippingProfileId,
        images: [{ url: placeholderImage(p.imageSeed) }],
        thumbnail: placeholderImage(p.imageSeed),
        options: [{ title: "Type", values: ["Default"] }],
        variants: [
          {
            title: "Default",
            sku: p.sku,
            options: { Type: "Default" },
            prices: [{ amount: p.price, currency_code: "inr" }],
            manage_inventory: true,
          },
        ],
        sales_channels: [{ id: store.default_sales_channel_id! }],
      })),
    },
  })

  logger.info("Setting inventory levels...")
  const { data: inventoryItems } = await query.graph({
    entity: "inventory_item",
    fields: ["id"],
  })
  await createInventoryLevelsWorkflow(container).run({
    input: {
      inventory_levels: inventoryItems.map((item) => ({
        inventory_item_id: item.id,
        location_id: stockLocationId,
        stocked_quantity: 100,
      })),
    },
  })

  logger.info("Finished seeding Autoroq catalog.")
}
