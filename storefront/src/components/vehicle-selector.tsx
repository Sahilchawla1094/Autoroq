"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { CarFront, Search } from "lucide-react"
import type { VehicleMake, VehicleModel } from "@/lib/vehicle"
import { Button } from "@/components/ui/button"

export function VehicleSelector({ makes }: { makes: VehicleMake[] }) {
  const router = useRouter()
  const [makeId, setMakeId] = useState("")
  const [models, setModels] = useState<VehicleModel[]>([])
  const [modelId, setModelId] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleMakeChange(value: string) {
    setMakeId(value)
    setModels([])
    setModelId("")

    if (!value) return

    setLoading(true)
    try {
      const res = await fetch(`/api/vehicle-models?make_id=${value}`)
      const data: { models: VehicleModel[] } = await res.json()
      setModels(data.models)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="rounded-md border border-border bg-white p-4 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-accent text-primary">
          <CarFront className="size-5" />
        </span>
        <div>
          <h2 className="font-display text-xl">Select your vehicle</h2>
          <p className="text-sm text-muted-foreground">
            Find compatible accessories for your make and model.
          </p>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Make
          </label>
          <select
            value={makeId}
            onChange={(e) => handleMakeChange(e.target.value)}
            className="mt-1 h-11 w-full rounded-md border border-border bg-background px-3 text-sm"
          >
            <option value="">Select make</option>
            {makes.map((make) => (
              <option key={make.id} value={make.id}>
                {make.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Model
          </label>
          <select
            value={modelId}
            onChange={(e) => setModelId(e.target.value)}
            disabled={!makeId || loading}
            className="mt-1 h-11 w-full rounded-md border border-border bg-background px-3 text-sm disabled:opacity-50"
          >
            <option value="">{loading ? "Loading..." : "Select model"}</option>
            {models.map((model) => (
              <option key={model.id} value={model.id}>
                {model.name} ({model.year_start}
                {model.year_end ? `-${model.year_end}` : "+"})
              </option>
            ))}
          </select>
        </div>

        <Button
          disabled={!modelId}
          onClick={() => router.push(`/vehicle/${modelId}`)}
          className="h-11 gap-2 px-5"
        >
          <Search className="size-4" />
          Find parts
        </Button>
      </div>
    </div>
  )
}
