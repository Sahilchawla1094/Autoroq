"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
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
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-end">
      <div className="flex-1">
        <label className="text-xs text-muted-foreground">Make</label>
        <select
          value={makeId}
          onChange={(e) => handleMakeChange(e.target.value)}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
        >
          <option value="">Select make</option>
          {makes.map((make) => (
            <option key={make.id} value={make.id}>
              {make.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex-1">
        <label className="text-xs text-muted-foreground">Model</label>
        <select
          value={modelId}
          onChange={(e) => setModelId(e.target.value)}
          disabled={!makeId || loading}
          className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm disabled:opacity-50"
        >
          <option value="">
            {loading ? "Loading..." : "Select model"}
          </option>
          {models.map((model) => (
            <option key={model.id} value={model.id}>
              {model.name} ({model.year_start}
              {model.year_end ? `–${model.year_end}` : "+"})
            </option>
          ))}
        </select>
      </div>

      <Button
        disabled={!modelId}
        onClick={() => router.push(`/vehicle/${modelId}`)}
      >
        Find parts
      </Button>
    </div>
  )
}
