"use client"

import { useEffect, useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Car } from "lucide-react"

type Vehicle = {
  regNumber: string
  make: string
  model: string
  variant?: string
  year: string
  fuel?: string
  insuranceStatus?: "active" | "expired" | "expiring"
}

export function VehicleInfoBar() {
  const [vehicle, setVehicle] = useState<Vehicle | null>(null)

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = window.localStorage.getItem("vehicle.selected")
        if (stored) {
          setVehicle(JSON.parse(stored))
        }
      } catch (e) {
        console.error("Failed to load vehicle", e)
      }
    }
  }, [])

  if (!vehicle) return null

  const statusConfig = {
    active: { label: "Active", class: "bg-[var(--color-success)] text-white" },
    expired: { label: "Expired", class: "bg-[var(--color-warning)]/20 text-[var(--color-warning)]" },
    expiring: { label: "Expiring Soon", class: "bg-[var(--color-warning)] text-black" },
  }

  const status = vehicle.insuranceStatus || "expired"
  const badge = statusConfig[status]

  return (
    <div className="flex flex-wrap items-center gap-2 px-3 py-2 rounded-lg border border-primary/20 bg-gradient-to-r from-primary/5 to-accent/5">
      <div className="flex items-center gap-1.5">
        <div className="p-1 rounded bg-gradient-to-br from-primary to-accent">
          <Car className="size-3.5 text-white" />
        </div>
        <span className="font-bold font-mono text-xs">{vehicle.regNumber}</span>
      </div>
      <div className="h-3 w-px bg-border hidden sm:block" />
      <span className="text-xs text-muted-foreground">
        {vehicle.make} {vehicle.model} {vehicle.variant && `• ${vehicle.variant}`} • {vehicle.year} • {vehicle.fuel}
      </span>
      <div className="ml-auto">
        <Badge className={`${badge.class} text-[10px] px-1.5 py-0`}>{badge.label}</Badge>
      </div>
    </div>
  )
}

