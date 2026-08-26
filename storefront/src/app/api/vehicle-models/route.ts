import { NextRequest, NextResponse } from "next/server"
import { listVehicleModels } from "@/lib/vehicle"

export async function GET(req: NextRequest) {
  const makeId = req.nextUrl.searchParams.get("make_id")
  if (!makeId) {
    return NextResponse.json({ models: [] })
  }

  const models = await listVehicleModels(makeId)
  return NextResponse.json({ models })
}
