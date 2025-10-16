"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { VehicleSearch } from "@/components/vehicle-search"
import { VehicleDetails } from "@/components/vehicle-details"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Shield } from "lucide-react"

const MOCKS = [
  {
    regNumber: "DL01AB1234",
    regDate: "2019-04-10",
    rto: "Delhi South",
    owner: "A. Sharma",
    make: "Honda",
    model: "City",
    variant: "ZX CVT",
    fuel: "Petrol",
    cc: "1498",
    year: "2019",
    insuranceStatus: "expiring",
    insurer: "SecureInsure",
    expiry: "2025-11-30",
    challans: [],
  },
  {
    regNumber: "MH12CD5678",
    regDate: "2018-08-21",
    rto: "Pune",
    owner: "A. Sharma",
    make: "Hyundai",
    model: "Creta",
    variant: "SX(O) Diesel",
    fuel: "Diesel",
    cc: "1591",
    year: "2018",
    insuranceStatus: "expired",
    insurer: "SafeCover",
    expiry: "2024-09-12",
    challans: [{ id: "CH001", date: "2025-08-12", amount: 500, reason: "No parking" }],
  },
] as const

export default function VehiclePage() {
  const [active, setActive] = useState<number | null>(null)
  const [vehicles, setVehicles] = useState<Array<any>>([])
  const [showAdd, setShowAdd] = useState(true)

  useEffect(() => {
    const storedVehicles = localStorage.getItem("vehicles")
    if (storedVehicles) {
      const parsed = JSON.parse(storedVehicles)
      setVehicles(parsed)
      setShowAdd(parsed.length === 0)
    } else {
      setShowAdd(true)
    }
  }, [])

  useEffect(() => {
    if (active !== null && vehicles[active]) {
      localStorage.setItem("vehicle.selected", JSON.stringify(vehicles[active]))
    }
  }, [active, vehicles])

  return (
    <main className="min-h-[100svh] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-30 pointer-events-none" />
      
      <header className="relative border-b backdrop-blur-md bg-background/80 sticky top-0 z-50 shadow-sm">
        <div className="mx-auto max-w-screen-xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-105">
              <Shield className="size-5 text-white" aria-hidden />
            </div>
            <span className="font-bold text-lg">SureDrive</span>
          </Link>
          <Button asChild variant="outline">
            <Link href="/plans">View Plans</Link>
          </Button>
        </div>
      </header>

      <section className="relative mx-auto max-w-screen-xl px-4 py-8 md:py-10 grid gap-8">
        <div className="grid gap-3 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold">
            My <span className="gradient-text">Vehicles</span>
          </h1>
          <p className="text-lg text-muted-foreground">Manage your vehicles and renew insurance in minutes.</p>
        </div>

        {vehicles.length > 0 && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 animate-slide-up">
            <Tabs
              value={active !== null ? String(active) : undefined}
              onValueChange={(v) => setActive(Number(v))}
              className="flex-1"
            >
              <TabsList className="w-full overflow-x-auto justify-start h-auto p-1 bg-muted/50 backdrop-blur-sm rounded-xl">
                {vehicles.map((v, idx) => (
                  <TabsTrigger 
                    key={v.regNumber} 
                    value={String(idx)}
                    className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all duration-300"
                  >
                    <span className="font-mono font-semibold">{v.regNumber}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Button
              variant="outline"
              onClick={() => {
                setActive(null)
                setShowAdd(true)
                setTimeout(() => document.getElementById("reg-input")?.focus(), 0)
              }}
              className="shadow-md hover:shadow-lg"
            >
              + Add Vehicle
            </Button>
          </div>
        )}

        {(vehicles.length === 0 || showAdd) && (
          <VehicleSearch
            initial=""
            onSearch={(reg) => {
              const cleaned = reg.trim().toUpperCase()
              if (!cleaned) return
              const foundIdx = vehicles.findIndex((v) => v.regNumber === cleaned)
              if (foundIdx >= 0) {
                setActive(foundIdx)
                try {
                  localStorage.setItem("vehicle.selected", JSON.stringify(vehicles[foundIdx]))
                } catch {}
                setShowAdd(false)
                return
              }
              const nextYear = new Date()
              nextYear.setFullYear(nextYear.getFullYear() + 1)
              const newVehicle = {
                regNumber: cleaned,
                regDate: new Date().toISOString().slice(0, 10),
                rto: "Bengaluru Central RTO",
                owner: "John Doe",
                make: "Honda",
                model: "City",
                variant: "VX CVT",
                fuel: "Petrol",
                cc: "1498",
                year: "2019",
                insuranceStatus: "active" as const,
                insurer: "SecureInsure",
                expiry: nextYear.toISOString().slice(0, 10),
                challans: [] as Array<any>,
              }
              setVehicles((prev) => {
                const next = [...prev, newVehicle]
                const idx = next.length - 1
                setActive(idx)
                try {
                  localStorage.setItem("vehicle.selected", JSON.stringify(newVehicle))
                  localStorage.setItem("vehicles", JSON.stringify(next))
                } catch {}
                return next
              })
              setShowAdd(false)
            }}
          />
        )}

        {active !== null && vehicles[active] && <VehicleDetails vehicle={vehicles[active] as any} />}
      </section>
    </main>
  )
}
