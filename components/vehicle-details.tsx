"use client"

import { useMemo, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { Pencil, Save, XCircle, AlertTriangle, Shield, CheckCircle2, Percent, Award, Loader2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { formatDateDisplay, isoToDisplayDash, formatDateSlash } from "@/lib/utils/date"
import { RegistrationDatePicker, PolicyExpiryDatePicker } from "@/components/ui/specialized-date-pickers"
import { useAppDispatch, useAppSelector } from "@/lib/store"
import { fetchAllQuotes, setNCBPercentage } from "@/lib/store/slices/vehicleSlice"
import { toast } from "sonner"
import { useThemeConfig } from "@/components/theme-config-provider"
import { getAllCoveragesEnabled, getAllCoveragesDisabled } from "@/lib/utils/coverage"

type Vehicle = {
  regNumber: string
  regDate: string
  rto: string
  owner: string
  make: string
  model: string
  variant: string
  fuel: string
  cc: string
  year: string
  insuranceStatus: "active" | "expired" | "expiring"
  insurer?: string
  expiry?: string
  policyNumber?: string
  engineNumber?: string
  chassisNumber?: string
  challans?: Array<{ id: string; date: string; amount: number; reason: string }>
}

function EditableRow({
  label,
  value,
  onChange,
  editing,
}: {
  label: string
  value: string
  editing: boolean
  onChange: (v: string) => void
}) {
  const display = value && value.trim().length > 0 ? value : "-"
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
      <div className="text-sm text-muted-foreground">{label}</div>
      <div className={cn("sm:col-span-2")}>
        {editing ? (
          <Input value={value} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <div className="font-medium">{display}</div>
        )}
      </div>
    </div>
  )
}

export function VehicleDetails({ vehicle: initial }: { vehicle: Vehicle }) {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { leadData, loading } = useAppSelector(state => state.vehicle)
  const { theme } = useThemeConfig() // Get theme config including coverageMode
  const [vehicle, setVehicle] = useState<Vehicle>(initial)
  const [editReg, setEditReg] = useState(false)
  const [editSpec, setEditSpec] = useState(false)
  const [editInsurance, setEditInsurance] = useState(false)
  const [showNCBDialog, setShowNCBDialog] = useState(false)
  const [claimMade, setClaimMade] = useState<boolean | null>(null)
  const [selectedNCB, setSelectedNCB] = useState<number | null>(null)
  const [isFetchingQuotes, setIsFetchingQuotes] = useState(false)

  // Check if vehicle is registered within last 6 months
  const isNewVehicle = useMemo(() => {
    if (!vehicle.regDate) return false
    
    const regDate = new Date(vehicle.regDate)
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
    
    return regDate > sixMonthsAgo
  }, [vehicle.regDate])

  // Update vehicle in localStorage whenever it changes
  useEffect(() => {
    try {
      // Update in localStorage
      localStorage.setItem("vehicle.selected", JSON.stringify(vehicle))
      
      // Update in vehicles array
      const storedVehicles = localStorage.getItem("vehicles")
      if (storedVehicles) {
        const vehicles = JSON.parse(storedVehicles)
        const updatedVehicles = vehicles.map((v: any) => 
          v.regNumber === vehicle.regNumber ? vehicle : v
        )
        localStorage.setItem("vehicles", JSON.stringify(updatedVehicles))
      }
    } catch (error) {
      console.error('Failed to update vehicle in storage:', error)
    }
  }, [vehicle])



  // Recalculate insurance status based on current expiry date
  const insuranceStatus = useMemo(() => {
    if (!vehicle.expiry) return "expired"
    
    const expiry = new Date(vehicle.expiry)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    expiry.setHours(0, 0, 0, 0)
    
    const daysToExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
    
    if (daysToExpiry < 0) return "expired"
    if (daysToExpiry <= 30) return "expiring"
    return "active"
  }, [vehicle.expiry])

  const statusBadge = useMemo(() => {
    const map = {
      active: { label: "Active", class: "bg-[var(--color-success)] text-white" },
      expired: { label: "Expired", class: "bg-[var(--color-warning)]/20 text-[var(--color-warning)]" },
      expiring: { label: "Expiring Soon", class: "bg-[var(--color-warning)] text-black" },
    } as const
    const s = map[insuranceStatus]
    return <Badge className={s.class}>{s.label}</Badge>
  }, [insuranceStatus])

  const ncbOptions = [0, 20, 25, 35, 45, 50]

  const handleViewQuotes = () => {
    // Check if there's a suggested NCB from vehicle API
    const storedApiData = localStorage.getItem(`vehicle.api.${vehicle.regNumber}`)
    
    if (storedApiData) {
      try {
        const apiData = JSON.parse(storedApiData)
        const rawData = apiData.rawData
        const previousPolicy = apiData.previousPolicyDetails || rawData?.previousPolicyDetails
        
        // Check for suggested NCB from API response structure
        const suggestedNCBObj = previousPolicy?.suggestedNoClaimBonus
        const suggestedNCB = suggestedNCBObj?.internalName || 
                            suggestedNCBObj?.displayName ||
                            previousPolicy?.noClaimBonus || 
                            previousPolicy?.ncbPercentage
        
        if (suggestedNCB) {
          // Parse the NCB value (could be "50" or "50%")
          const ncbString = suggestedNCB.toString().replace('%', '')
          const ncbValue = parseInt(ncbString)
          
          if (!isNaN(ncbValue) && ncbValue >= 0) {
            console.log('✅ Pre-selecting NCB from API:', ncbValue)
            // Pre-select No (no claim made) and the suggested NCB
            setClaimMade(false)
            setSelectedNCB(ncbValue)
          } else {
            console.log('⚠️ Invalid NCB value from API:', suggestedNCB)
            // No valid NCB found, don't pre-select
            setClaimMade(null)
            setSelectedNCB(null)
          }
        } else {
          console.log('ℹ️ No NCB data in API, user must select manually')
          // No NCB data available, don't pre-select
          setClaimMade(null)
          setSelectedNCB(null)
        }
      } catch (e) {
        console.warn('❌ Could not parse NCB from API data:', e)
        setClaimMade(null)
        setSelectedNCB(null)
      }
    } else {
      console.log('ℹ️ No API data found, user must select manually')
      // No API data, don't pre-select
      setClaimMade(null)
      setSelectedNCB(null)
    }
    
    setShowNCBDialog(true)
  }

  const handleClaimResponse = (madeClaim: boolean) => {
    setClaimMade(madeClaim)
    if (madeClaim) {
      setSelectedNCB(0)
    }
  }

  const handleNCBSelection = (ncb: number) => {
    setSelectedNCB(ncb)
  }

  const handleContinue = async () => {
    const ncbValue = claimMade ? 0 : selectedNCB
    if (ncbValue !== null) {
      // Store NCB percentage in Redux
      dispatch(setNCBPercentage(ncbValue))
      
      // Store in localStorage for backup
      localStorage.setItem("selectedNCB", JSON.stringify(ncbValue))
      localStorage.setItem("ncb.percentage", ncbValue.toString()) // For easy retrieval
      localStorage.setItem("selectedVehicle", JSON.stringify(vehicle))
      
      setShowNCBDialog(false)
      setIsFetchingQuotes(true)

      // Step 2: Fetch quotes for all plan types in parallel
      try {
        // Get lead data from localStorage if not in Redux
        let clientLeadId = leadData?.clientLeadId
        
        if (!clientLeadId) {
          const storedLead = localStorage.getItem(`vehicle.lead.${vehicle.regNumber}`)
          if (storedLead) {
            const leadInfo = JSON.parse(storedLead)
            clientLeadId = leadInfo.leadData?.clientLeadId
          }
        }

        if (!clientLeadId) {
          toast.error("Lead information not found. Please try again.")
          setIsFetchingQuotes(false)
          return
        }

        // Get vehicle API data for applicablePlanTypes
        const storedApiData = localStorage.getItem(`vehicle.api.${vehicle.regNumber}`)
        let applicablePlanTypes = ['1OD+1TP', '1OD', '1TP'] // Default
        
        if (storedApiData) {
          try {
            const apiData = JSON.parse(storedApiData)
            const rawData = apiData.rawData
            const newInsuranceDetails = apiData.newInsuranceDetails || rawData?.newInsuranceDetails
            
            // Extract plan types from API structure
            const apiPlanTypes = newInsuranceDetails?.applicablePlanTypes
            
            if (apiPlanTypes && Array.isArray(apiPlanTypes)) {
              // Map from API format to internal format
              applicablePlanTypes = apiPlanTypes.map((pt: any) => 
                pt.internalName || pt
              ).filter(Boolean)
              console.log('✅ Using plan types from API:', applicablePlanTypes)
            }
          } catch (e) {
            console.warn('Could not parse applicablePlanTypes from API data')
          }
        }

        toast.loading("Fetching insurance quotes from multiple providers...", { id: 'quotes-fetch' })

        // Get previous policy details from stored API data if available
        let previousPolicyDetails = null
        if (storedApiData) {
          try {
            const apiData = JSON.parse(storedApiData)
            const rawData = apiData.rawData
            const apiPreviousPolicy = apiData.previousPolicyDetails
            
            // Check if vehicle has existing insurance
            if (rawData?.vehicleInsuranceUpto && vehicle.expiry) {
              // Use insurerCode from API previousPolicyDetails if available
              const insurerCode = apiPreviousPolicy?.insurerCode || 
                                 rawData?.previousPolicyDetails?.insurerCode || 
                                 rawData?.vehicleInsuranceCompanyName || 
                                 "BAJAJ_ALLIANZ"
              
              previousPolicyDetails = {
                planType: apiPreviousPolicy?.planType || "1OD+1TP",
                validTill: formatDateSlash(vehicle.expiry),
                insurerCode: insurerCode,
                noClaimBonus: ncbValue.toString(),
                odExpiryDate: formatDateSlash(vehicle.expiry),
                tpExpiryDate: formatDateSlash(vehicle.expiry),
                hasFiledClaim: claimMade ? "true" : "false",
                prevInsurerCode: insurerCode, // Use same insurerCode
                coverages: []
              }
            }
          } catch (e) {
            console.warn('Could not parse previous policy details from API data')
          }
        }

        // Extract more details from stored API data for customer info
        let customerGender = "MALE"
        let customerPincode = "125001"
        let customerDob = "05/11/1991"
        let customerMobile = "9999999999"
        
        if (storedApiData) {
          try {
            const apiData = JSON.parse(storedApiData)
            const rawData = apiData.rawData
            const customerDetails = apiData.customerDetails || rawData?.customerDetails
            
            if (customerDetails) {
              customerGender = customerDetails.gender || customerGender
              customerPincode = customerDetails.pincode || customerPincode
              customerDob = customerDetails.dobOrDoi || customerDetails.dateOfBirth || customerDob
              customerMobile = customerDetails.mobileNumber || customerMobile
            }
          } catch (e) {
            console.warn('Could not parse customer details from API data')
          }
        }

        const result = await dispatch(fetchAllQuotes({
          clientLeadId,
          vehicleDetails: {
            registrationNo: vehicle.regNumber,
            make: vehicle.make,
            model: vehicle.model,
            variant: vehicle.variant,
            fuelType: vehicle.fuel,
            registrationDate: formatDateSlash(vehicle.regDate), // Convert to DD/MM/YYYY
            rtoCode: vehicle.regNumber?.substring(0, 4),
            year: vehicle.year,
            cc: vehicle.cc,
          },
          customerDetails: {
            fullName: vehicle.owner,
            mobileNumber: customerMobile,
            gender: customerGender,
            pincode: customerPincode,
            dobOrDoi: customerDob,
          },
          previousPolicyDetails, // Include if available
          ncbPercentage: ncbValue,
          idvPreference: 'minimumIdv',
          applicablePlanTypes,
          // ✅ Set coverages based on coverage mode
          coverages: theme.coverageMode === 'dynamic-pricing' 
            ? getAllCoveragesEnabled()  // Fetch all coverages with pricing
            : getAllCoveragesDisabled(), // Fetch with no coverages (current behavior)
        }))

        if (fetchAllQuotes.fulfilled.match(result)) {
          // Extract and store quoteIds for future retrieval from database
          const quoteIds: any = {}
          
          result.payload.forEach((item: any) => {
            if (item.data && item.data.quoteId) {
              if (item.planType === '1OD+1TP') {
                quoteIds.comprehensive = item.data.quoteId
              } else if (item.planType === '1OD') {
                quoteIds.ownDamage = item.data.quoteId
              } else if (item.planType === '1TP') {
                quoteIds.thirdParty = item.data.quoteId
              }
            }
          })
          
          // Store quoteIds in localStorage for database retrieval on refresh
          if (Object.keys(quoteIds).length > 0) {
            try {
              localStorage.setItem(`quotes.ids.${vehicle.regNumber}`, JSON.stringify(quoteIds))
              console.log('✅ Stored quoteIds for future retrieval:', quoteIds)
            } catch (error) {
              console.error('Failed to store quoteIds:', error)
            }
          }
          
          toast.success("Quotes fetched successfully!", { id: 'quotes-fetch' })
          setIsFetchingQuotes(false)
          router.push("/plans")
        } else {
          toast.error("Failed to fetch quotes. Please try again.", { id: 'quotes-fetch' })
          setIsFetchingQuotes(false)
        }
      } catch (error) {
        console.error('Quote fetch error:', error)
        toast.error("Failed to fetch quotes. Please try again.", { id: 'quotes-fetch' })
        setIsFetchingQuotes(false)
      }
    }
  }

  return (
    <>
      <div className="grid gap-6 animate-slide-up">
        {/* Registration Details */}
        <Card >
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl">Registration Details</CardTitle>
            <div className="flex items-center gap-3">
              {editReg ? (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditReg(false)} aria-label="Cancel changes">
                    <XCircle className="size-4" /> Cancel
                  </Button>
                  <Button size="sm" onClick={() => setEditReg(false)} aria-label="Save changes">
                    <Save className="size-4" /> Save
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditReg(true)
                  }}
                  aria-label="Edit registration details"
                >
                  <Pencil className="size-4" /> Edit
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="grid gap-3">
            {/* Registration Number - Always Read-only */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
              <div className="text-sm text-muted-foreground">Registration Number</div>
              <div className="sm:col-span-2 font-medium font-mono">{vehicle.regNumber}</div>
            </div>
            {editReg ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                <div className="text-sm text-muted-foreground">Registration Date</div>
                <div className="sm:col-span-2">
                  <RegistrationDatePicker 
                    value={vehicle.regDate} 
                    onChange={(date) => setVehicle((s) => ({ ...s, regDate: date || "" }))}
                  />
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                <div className="text-sm text-muted-foreground">Registration Date</div>
                <div className="sm:col-span-2 font-medium">{isoToDisplayDash(vehicle.regDate)}</div>
              </div>
            )}
            <EditableRow
              label="RTO Location"
              value={vehicle.rto}
              editing={editReg}
              onChange={(v) => setVehicle((s) => ({ ...s, rto: v }))}
            />
            <EditableRow
              label="Owner Name"
              value={vehicle.owner}
              editing={editReg}
              onChange={(v) => setVehicle((s) => ({ ...s, owner: v }))}
            />
          </CardContent>
        </Card>

        {/* Vehicle Specs */}
        <Card >
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-xl">Vehicle Specifications</CardTitle>
            {editSpec ? (
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditSpec(false)}>
                  <XCircle className="size-4 mr-1" /> Cancel
                </Button>
                <Button size="sm" onClick={() => setEditSpec(false)}>
                  <Save className="size-4 mr-1" /> Save
                </Button>
              </div>
            ) : (
              <Button size="sm" variant="outline" onClick={() => {
                setEditSpec(true)
              }}>
                <Pencil className="size-4 mr-1" /> Edit
              </Button>
            )}
          </CardHeader>
          <CardContent className="grid gap-3">
            <EditableRow
              label="Make"
              value={vehicle.make}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, make: v }))}
            />
            <EditableRow
              label="Model"
              value={vehicle.model}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, model: v }))}
            />
            <EditableRow
              label="Variant"
              value={vehicle.variant}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, variant: v }))}
            />
            <EditableRow
              label="Fuel Type"
              value={vehicle.fuel}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, fuel: v }))}
            />
            <EditableRow
              label="CC"
              value={vehicle.cc}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, cc: v }))}
            />
            <EditableRow
              label="Manufacturing Year"
              value={vehicle.year}
              editing={editSpec}
              onChange={(v) => setVehicle((s) => ({ ...s, year: v }))}
            />
            {vehicle.engineNumber && (
              <EditableRow
                label="Engine Number"
                value={vehicle.engineNumber}
                editing={editSpec}
                onChange={(v) => setVehicle((s) => ({ ...s, engineNumber: v }))}
              />
            )}
            {vehicle.chassisNumber && (
              <EditableRow
                label="Chassis Number"
                value={vehicle.chassisNumber}
                editing={editSpec}
                onChange={(v) => setVehicle((s) => ({ ...s, chassisNumber: v }))}
              />
            )}
          </CardContent>
        </Card>

        {/* Insurance History - Only show if vehicle is older than 6 months */}
        {!isNewVehicle && (
          <Card >
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-xl">Insurance History</CardTitle>
              {editInsurance ? (
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => setEditInsurance(false)}>
                    <XCircle className="size-4 mr-1" /> Cancel
                  </Button>
                  <Button size="sm" onClick={() => {
                    // Update insurance status based on new expiry date
                    const newStatus = (() => {
                      if (!vehicle.expiry) return "expired"
                      const expiry = new Date(vehicle.expiry)
                      const today = new Date()
                      today.setHours(0, 0, 0, 0)
                      expiry.setHours(0, 0, 0, 0)
                      const daysToExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
                      if (daysToExpiry < 0) return "expired"
                      if (daysToExpiry <= 30) return "expiring"
                      return "active"
                    })()
                    
                    setVehicle((s) => ({ ...s, insuranceStatus: newStatus }))
                    setEditInsurance(false)
                  }}>
                    <Save className="size-4 mr-1" /> Save
                  </Button>
                </div>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setEditInsurance(true)}>
                  <Pencil className="size-4 mr-1" /> Edit
                </Button>
              )}
            </CardHeader>
            <CardContent className="grid gap-3">
              <EditableRow
                label="Current Insurer"
                value={vehicle.insurer || ""}
                editing={editInsurance}
                onChange={(v) => setVehicle((s) => ({ ...s, insurer: v || undefined }))}
              />
              {editInsurance ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <div className="text-sm text-muted-foreground">Expiry Date</div>
                  <div className="sm:col-span-2">
                    <PolicyExpiryDatePicker 
                      value={vehicle.expiry} 
                      onChange={(date) => setVehicle((s) => ({ ...s, expiry: date }))}
                      registrationDate={vehicle.regDate}
                    />
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                  <div className="text-sm text-muted-foreground">Expiry Date</div>
                  <div className="sm:col-span-2 font-medium">{formatDateDisplay(vehicle.expiry)}</div>
                </div>
              )}
              {vehicle.policyNumber && (
                <EditableRow
                  label="Policy Number"
                  value={vehicle.policyNumber}
                  editing={editInsurance}
                  onChange={(v) => setVehicle((s) => ({ ...s, policyNumber: v || undefined }))}
                />
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-center">
                <div className="text-sm text-muted-foreground">Status</div>
                <div className="sm:col-span-2">{statusBadge}</div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Challan Information */}
        {vehicle.challans && vehicle.challans.length > 0 && (
          <Card className="hover-lift border-orange-500/20 bg-gradient-to-br from-orange-500/5 to-transparent">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-xl">
                <div className="p-2 rounded-lg bg-orange-500/10">
                  <AlertTriangle className="size-5 text-orange-500" aria-hidden />
                </div>
                Pending Challans
              </CardTitle>
              <Badge className="bg-orange-500 text-white font-semibold">{vehicle.challans.length} pending</Badge>
            </CardHeader>
            <CardContent className="grid gap-3">
              {vehicle.challans.map((c) => (
                <div key={c.id} className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Date:</span> {c.date}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Amount:</span> ₹{c.amount}
                  </div>
                  <div className="md:col-span-2">
                    <span className="text-muted-foreground">Reason:</span> {c.reason}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Sticky CTA */}
      <div className="sticky bottom-0 mt-8 pb-6">
        <div className="rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 p-6 md:p-8 shadow-lg backdrop-blur-sm">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="size-5 text-green-500" />
                <p className="font-semibold text-lg">Ready to View Your Quotes</p>
              </div>
              <p className="text-sm text-muted-foreground">
                Compare plans from top insurers and find the perfect coverage for your vehicle.
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Shield className="size-3" />
                <span>Secure checkout with trusted insurance providers</span>
              </div>
            </div>
            <div className="w-full md:w-auto">
              <Button 
                size="lg"
                className="w-full md:w-auto h-11 shadow-glow font-bold text-base px-8"
                onClick={handleViewQuotes}
                disabled={isFetchingQuotes}
              >
                {isFetchingQuotes ? (
                  <>
                    <Loader2 className="size-4 animate-spin mr-2" />
                    Loading...
                  </>
                ) : (
                  "View Quotes →"
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* NCB Confirmation Dialog */}
      <Dialog open={showNCBDialog} onOpenChange={setShowNCBDialog}>
        <DialogContent className="sm:max-w-[480px] border-border/50">
          <DialogHeader>
            <div className="flex items-center gap-3 mb-1">
              <div className="p-2.5 rounded-lg bg-gradient-to-br from-primary to-accent">
                <Shield className="size-5 text-white" />
              </div>
              <div className="text-left">
                <DialogTitle className="text-lg">No Claim Bonus</DialogTitle>
                <DialogDescription className="text-xs mt-0.5">
                  {claimMade === null ? "Tell us about your claim history" : claimMade ? "NCB not applicable" : "Select your current NCB"}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 mt-2">
            {/* Question */}
            <div className="space-y-2.5">
              <label className="text-sm font-medium">
                Did you make any claim in your existing policy?
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant={claimMade === true ? "default" : "outline"}
                  onClick={() => handleClaimResponse(true)}
                  className="h-auto py-3 px-4 justify-start"
                >
                  <div className="text-left">
                    <div className="font-semibold text-sm">Yes</div>
                    <div className="text-xs opacity-80">Made a claim</div>
                  </div>
                </Button>
                <Button
                  type="button"
                  variant={claimMade === false ? "default" : "outline"}
                  onClick={() => handleClaimResponse(false)}
                  className="h-auto py-3 px-4 justify-start"
                >
                  <div className="text-left">
                    <div className="font-semibold text-sm">No</div>
                    <div className="text-xs opacity-80">No claims</div>
                  </div>
                </Button>
              </div>
            </div>

            {/* NCB Result for Yes */}
            {claimMade === true && (
              <div className="rounded-lg border bg-muted/50 p-3.5 animate-slide-up">
                <div className="flex items-start gap-2.5">
                  <div className="p-1.5 rounded-md bg-background">
                    <Percent className="size-3.5 text-muted-foreground" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <p className="text-sm font-medium">Your NCB: 0%</p>
                    <p className="text-xs text-muted-foreground">
                      NCB resets to 0% when a claim is made during the policy period.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* NCB Options for No */}
            {claimMade === false && (
              <div className="space-y-2.5 animate-slide-up">
                <label className="text-sm font-medium">
                  Select your current NCB percentage
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {ncbOptions.map((ncb) => (
                    <button
                      key={ncb}
                      type="button"
                      onClick={() => handleNCBSelection(ncb)}
                      className={cn(
                        "h-12 rounded-lg border transition-all duration-200",
                        "flex flex-col items-center justify-center gap-0.5",
                        "hover:border-primary/50 hover:bg-primary/5",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
                        selectedNCB === ncb
                          ? "border-primary bg-primary/10 text-primary shadow-sm"
                          : "border-border bg-background text-foreground"
                      )}
                    >
                      <span className="text-base font-semibold">{ncb}%</span>
                      {selectedNCB === ncb && (
                        <CheckCircle2 className="size-3 opacity-80" />
                      )}
                    </button>
                  ))}
                </div>
                
              </div>
            )}
          </div>

          <div className="flex gap-2.5 mt-4">
            <Button
              variant="outline"
              onClick={() => setShowNCBDialog(false)}
              className="flex-1"
              disabled={isFetchingQuotes}
            >
              Cancel
            </Button>
            <Button
              onClick={handleContinue}
              disabled={selectedNCB === null || isFetchingQuotes}
              className="flex-1"
            >
              {isFetchingQuotes ? (
                <>
                  <Loader2 className="size-4 animate-spin mr-2" />
                  Fetching Quotes...
                </>
              ) : (
                "Continue"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
