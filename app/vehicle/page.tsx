"use client"

import Link from "next/link"
import { useState, useEffect } from "react"
import { VehicleSearch } from "@/components/vehicle-search"
import { VehicleDetails } from "@/components/vehicle-details"
import { BackgroundIllustration } from "@/components/background-illustration"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Shield, Loader2, XCircle, AlertTriangle } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/lib/store"
import { searchVehicle, clearVehicle, createLead } from "@/lib/store/slices/vehicleSlice"
import { toast } from "sonner"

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
    insurer: "ICICI Lombard",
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
    insurer: "Bajaj Allianz",
    expiry: "2024-09-12",
    challans: [{ id: "CH001", date: "2025-08-12", amount: 500, reason: "No parking" }],
  },
] as const

export default function VehiclePage() {
  const dispatch = useAppDispatch()
  const { vehicleSearchLoading, error } = useAppSelector(state => state.vehicle)
  const [active, setActive] = useState<number | null>(null)
  const [vehicles, setVehicles] = useState<Array<any>>([])
  const [showAdd, setShowAdd] = useState(true)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [vehicleToDelete, setVehicleToDelete] = useState<{index: number, regNumber: string} | null>(null)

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
      
      {/* Background Illustrations */}
      <BackgroundIllustration variant="vehicle" />
      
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

      <section className="relative mx-auto max-w-screen-xl px-4 py-8 md:py-10">
        <div className="grid gap-3 animate-fade-in mb-8">
          <h1 className="text-3xl md:text-4xl font-bold">
            My <span className="gradient-text">Vehicles</span>
          </h1>
          <p className="text-lg text-muted-foreground">Manage your vehicles and renew insurance in minutes.</p>
        </div>

        {/* Mobile: Vehicle selection at top, Desktop: Sidebar layout */}
        {vehicles.length > 0 && (
          <div className="lg:hidden mb-6 animate-slide-up">
            <div className="flex flex-col gap-4">
              <h3 className="font-bold text-lg">Select Vehicle</h3>
              <Tabs
                value={active !== null ? String(active) : undefined}
                onValueChange={(v) => setActive(Number(v))}
                className="w-full"
              >
                <TabsList className="w-full overflow-x-auto justify-start h-auto p-1 bg-muted/50 backdrop-blur-sm rounded-xl">
                  {vehicles.map((v, idx) => (
                    <TabsTrigger 
                      key={v.regNumber} 
                      value={String(idx)}
                      className="data-[state=active]:bg-gradient-to-br data-[state=active]:from-primary data-[state=active]:to-accent data-[state=active]:text-white data-[state=active]:shadow-lg rounded-lg transition-all duration-300 whitespace-nowrap"
                    >
                      <div className="flex flex-col items-center gap-1">
                        <span className="font-mono font-semibold text-sm">{v.regNumber}</span>
                        <span className="text-xs opacity-75">{v.make}</span>
                      </div>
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
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left side: Vehicle details (3 columns on desktop, full width on mobile) */}
          <div className="lg:col-span-3 space-y-6">
            {(vehicles.length === 0 || showAdd) && (
              <VehicleSearch
                initial=""
                onSearch={async (reg) => {
                  const cleaned = reg.trim().toUpperCase()
                  if (!cleaned) {
                    toast.error("Please enter a valid registration number")
                    return
                  }

                  // Check if vehicle already exists
                  const foundIdx = vehicles.findIndex((v) => v.regNumber === cleaned)
                  if (foundIdx >= 0) {
                    setActive(foundIdx)
                    try {
                      localStorage.setItem("vehicle.selected", JSON.stringify(vehicles[foundIdx]))
                    } catch {}
                    setShowAdd(false)
                    toast.success("Vehicle found in your list")
                    return
                  }

                  // Fetch vehicle details from API
                  toast.loading("Fetching vehicle details...", { id: 'vehicle-search' })
                  
                  try {
                    const result = await dispatch(searchVehicle(cleaned))
                    
                    if (searchVehicle.fulfilled.match(result)) {
                      const apiData = result.payload.results?.[0]
                      
                      if (!apiData) {
                        toast.error("Vehicle not found", { id: 'vehicle-search' })
                        return
                      }

                      // Calculate insurance status based on expiry
                      const calculateInsuranceStatus = (expiryDate?: string): "active" | "expired" | "expiring" => {
                        if (!expiryDate) return "expired"
                        const expiry = new Date(expiryDate)
                        const today = new Date()
                        const daysToExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
                        
                        if (daysToExpiry < 0) return "expired"
                        if (daysToExpiry <= 30) return "expiring"
                        return "active"
                      }

                      // Map API response to vehicle structure using actual response format
                      const rawData = apiData._rawData?.data || apiData._rawData
                      
                      // Use centralized date utility
                      const { apiDateToISO } = await import('@/lib/utils/date')
                      
                      const newVehicle = {
                        regNumber: rawData?.regNo || rawData?.vehicleNumber || cleaned,
                        regDate: apiDateToISO(rawData?.regDate) || "",
                        rto: rawData?.regAuthority || (rawData?.rtoCode ? `${rawData.rtoCode} RTO` : ""),
                        owner: rawData?.owner || rawData?.customerDetails?.fullName || "",
                        make: rawData?.enMake || "",
                        model: rawData?.enModel || rawData?.model || "",
                        variant: rawData?.variant || "",
                        fuel: rawData?.type || "",
                        cc: rawData?.vehicleCubicCapacity || "",
                        year: rawData?.vehicleManufacturingMonthYear?.split('/')?.[1] || 
                              rawData?.regDate?.split('/')?.[2] || "",
                        insuranceStatus: calculateInsuranceStatus(apiDateToISO(rawData?.vehicleInsuranceUpto)),
                        insurer: rawData?.vehicleInsuranceCompanyName || undefined,
                        expiry: apiDateToISO(rawData?.vehicleInsuranceUpto) || undefined,
                        policyNumber: rawData?.vehicleInsurancePolicyNumber || undefined,
                        engineNumber: rawData?.engine || undefined,
                        chassisNumber: rawData?.chassis || undefined,
                        challans: [] as Array<any>,
                        // Store complete API response for future use
                        apiResponse: result.payload,
                      }

                      // Store complete API data separately for easy access
                      try {
                        localStorage.setItem(`vehicle.api.${cleaned}`, JSON.stringify({
                          timestamp: new Date().toISOString(),
                          regNumber: cleaned,
                          rawData: rawData,
                          fullResponse: result.payload,
                          vehicleDetails: rawData?.vehicleDetails,
                          previousPolicyDetails: rawData?.previousPolicyDetails,
                          customerDetails: rawData?.customerDetails,
                          nomineeDetails: rawData?.nomineeDetails,
                          newInsuranceDetails: rawData?.newInsuranceDetails,
                        }))
                      } catch (error) {
                        console.error('Failed to store API data:', error)
                      }

                      // Add to vehicles list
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
                      toast.success("Vehicle details loaded successfully", { id: 'vehicle-search' })

                      // Step 1: Create lead after vehicle registration
                      try {
                        const leadResult = await dispatch(createLead({
                          customerDetails: {
                            fullName: rawData?.owner || rawData?.customerDetails?.fullName || "Customer",
                            email: rawData?.customerDetails?.email,
                          },
                          vehicleDetails: {
                            registrationNo: cleaned,
                          },
                          mobileNumber: rawData?.customerDetails?.mobileNumber || "9999999999", // TODO: Prompt user for mobile
                        }))

                        if (createLead.fulfilled.match(leadResult)) {
                          console.log('✅ Lead created:', leadResult.payload)
                          
                          // Store lead data with vehicle for future reference
                          try {
                            localStorage.setItem(`vehicle.lead.${cleaned}`, JSON.stringify({
                              timestamp: new Date().toISOString(),
                              regNumber: cleaned,
                              leadData: leadResult.payload,
                            }))
                          } catch (error) {
                            console.error('Failed to store lead data:', error)
                          }
                        } else {
                          console.warn('⚠️ Lead creation failed:', leadResult.payload)
                          // Don't show error to user - lead creation is background process
                        }
                      } catch (error) {
                        console.error('❌ Lead creation error:', error)
                        // Don't block user flow even if lead creation fails
                      }
                    } else {
                      toast.error(result.payload as string || "Failed to fetch vehicle details", { id: 'vehicle-search' })
                    }
                  } catch (error: any) {
                    console.error('Vehicle search error:', error)
                    toast.error("Failed to fetch vehicle details. Please try again.", { id: 'vehicle-search' })
                  }
                }}
              />
            )}
            
            {vehicleSearchLoading && (
              <div className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-8 shadow-lg">
                <div className="flex flex-col items-center justify-center gap-4">
                  <Loader2 className="size-8 animate-spin text-primary" />
                  <p className="text-sm text-muted-foreground">Fetching vehicle details from RTO database...</p>
                </div>
              </div>
            )}

            {active !== null && vehicles[active] && <VehicleDetails key={vehicles[active].regNumber} vehicle={vehicles[active] as any} />}
          </div>

          {/* Right side: Vehicle selection (1 column on desktop, hidden on mobile) */}
          {vehicles.length > 0 && (
            <div className="hidden lg:block lg:col-span-1 space-y-4">
              <div className="rounded-2xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95 backdrop-blur-sm p-4 shadow-lg">
                <h3 className="font-bold text-lg mb-4">Vehicle List</h3>
                <div className="space-y-2">
                  {vehicles.map((v, idx) => (
                    <div
                      key={v.regNumber}
                      className={`relative group w-full p-3 rounded-lg border-2 transition-all duration-300 ${
                        active === idx
                          ? "border-primary bg-gradient-to-br from-primary to-accent text-white shadow-lg"
                          : "border-border/50 bg-card hover:border-primary/50 hover:bg-primary/5"
                      }`}
                    >
                      <button
                        onClick={() => setActive(idx)}
                        className="w-full text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${
                            active === idx 
                              ? "bg-white/20" 
                              : "bg-gradient-to-br from-primary/20 to-accent/20"
                          }`}>
                            <Shield className={`size-4 ${active === idx ? "text-white" : "text-primary"}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`font-mono font-semibold ${active === idx ? "text-white" : "text-foreground"}`}>
                              {v.regNumber}
                            </div>
                            <div className={`text-xs ${active === idx ? "text-white/80" : "text-muted-foreground"}`}>
                              {v.make} {v.model}
                            </div>
                          </div>
                        </div>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setVehicleToDelete({ index: idx, regNumber: v.regNumber })
                          setDeleteDialogOpen(true)
                        }}
                        className={`absolute top-2 right-2 p-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity ${
                          active === idx ? "bg-white/20 hover:bg-white/30 text-white" : "bg-destructive/10 hover:bg-destructive/20 text-destructive"
                        }`}
                        aria-label="Delete vehicle"
                      >
                        <XCircle className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              
              <Button
                variant="outline"
                onClick={() => {
                  setActive(null)
                  setShowAdd(true)
                  setTimeout(() => document.getElementById("reg-input")?.focus(), 0)
                }}
                className="w-full shadow-md hover:shadow-lg"
              >
                + Add Vehicle
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="sm:max-w-[400px] border-border/50">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2.5 rounded-lg bg-destructive/10">
                <AlertTriangle className="size-5 text-destructive" />
              </div>
              <div className="text-left">
                <DialogTitle className="text-lg">Delete Vehicle</DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  This action cannot be undone
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            <p className="text-sm text-muted-foreground">
              Are you sure you want to delete vehicle{' '}
              <span className="font-mono font-semibold text-foreground">
                {vehicleToDelete?.regNumber}
              </span>
              ? All associated data will be removed.
            </p>
          </div>

          <div className="flex gap-2.5 mt-4">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false)
                setVehicleToDelete(null)
              }}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (vehicleToDelete) {
                  const idx = vehicleToDelete.index
                  setVehicles((prev) => {
                    const next = prev.filter((_, i) => i !== idx)
                    if (active === idx) {
                      setActive(next.length > 0 ? 0 : null)
                    } else if (active !== null && active > idx) {
                      setActive(active - 1)
                    }
                    try {
                      localStorage.setItem("vehicles", JSON.stringify(next))
                      if (next.length > 0) {
                        const newActiveIdx = active === idx ? 0 : (active !== null && active > idx) ? active - 1 : (active ?? 0)
                        localStorage.setItem("vehicle.selected", JSON.stringify(next[newActiveIdx]))
                      } else {
                        localStorage.removeItem("vehicle.selected")
                      }
                    } catch {}
                    return next
                  })
                  toast.success("Vehicle deleted successfully")
                  setDeleteDialogOpen(false)
                  setVehicleToDelete(null)
                }
              }}
              className="flex-1"
            >
              Delete
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </main>
  )
}
