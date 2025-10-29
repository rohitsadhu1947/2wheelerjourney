"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { BackgroundIllustration } from "@/components/background-illustration"
import { Shield, CheckCircle2, User, Car, FileText, ArrowRight, AlertCircle, ChevronDown, ChevronUp, CalendarIcon, Edit2, Save, X, Lock } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { RazorpayPopup } from "@/components/razorpay-popup"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { ADDONS } from "@/components/addons-panel"

type IDType = "pan" | "aadhaar" | "passport" | "voter-id"

type Customer = {
  fullName?: string
  dateOfBirth?: string
  gender?: "MALE" | "FEMALE" | "OTHER"
  idType?: IDType
  idNumber?: string
  email?: string
  phone?: string
  address1?: string
  address2?: string
  city?: string
  state?: string
  zip?: string
}

type Nominee = {
  fullName?: string
  relationship?: string
  dateOfBirth?: string
  phone?: string
}

type Vehicle = {
  regNumber: string
  make?: string
  model?: string
  variant?: string
  year?: string
  engineNumber?: string
  chassisNumber?: string
}

type PreviousPolicyType = "comprehensive" | "third-party"

type PolicyDetails = {
  insurer?: string
  expiryDate?: string
  policyNumber?: string
}

type CheckoutPayload = {
  plan: any
  addons: string[]
  vehicle: Vehicle | null
  customer?: Customer
  previousPolicy?: {
    policyType?: PreviousPolicyType
    odPolicy?: PolicyDetails
    tpPolicy?: PolicyDetails
  }
  ts: number
}

export default function ProposalPage() {
  const router = useRouter()
  const [data, setData] = useState<CheckoutPayload | null>(null)
  const [customer, setCustomer] = useState<Customer>({})
  const [nominee, setNominee] = useState<Nominee>({})
  const [vehicle, setVehicle] = useState<Vehicle>({
    regNumber: "",
    make: "",
    model: "",
    variant: "",
    year: "",
    engineNumber: "",
    chassisNumber: "",
  })
  const [policyType, setPolicyType] = useState<PreviousPolicyType>("comprehensive")
  const [odPolicy, setOdPolicy] = useState<PolicyDetails>({})
  const [tpPolicy, setTpPolicy] = useState<PolicyDetails>({})
  const [showAddons, setShowAddons] = useState(false)
  const [step, setStep] = useState<"basic" | "complete">("basic")
  const [isLoadingCustomer, setIsLoadingCustomer] = useState(false)
  const [showRazorpay, setShowRazorpay] = useState(false)
  const [isEditingVehicle, setIsEditingVehicle] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem("selectedCheckout")
      const vehicleRaw = localStorage.getItem("vehicle.selected")
      
      if (raw) {
        const parsed: CheckoutPayload = JSON.parse(raw)
        let vehicleData: any = null
        
        // Try to get vehicle data from vehicle.selected localStorage
        if (vehicleRaw) {
          vehicleData = JSON.parse(vehicleRaw)
        }
        
        // Pre-fill customer name from vehicle data if available
        const initialCustomer: Customer = {
          fullName: vehicleData?.customerName || vehicleData?.ownerName || "",
          // Leave other fields empty for API integration
        }
        
        // Extract previous policy details from vehicle data
        let initialOdPolicy: PolicyDetails = {}
        let initialTpPolicy: PolicyDetails = {}
        
        if (vehicleData?._rawData?.previousPolicyDetails) {
          const prevPolicy = vehicleData._rawData.previousPolicyDetails
          
          // Map insurer code to name (you can expand this mapping)
          const insurerCodeMap: Record<string, string> = {
            "ICICI_DIGITAL": "ICICI Lombard",
            "DIGIT": "Digit Insurance",
            "HDFC_ERGO": "HDFC ERGO",
            "BAJAJ": "Bajaj Allianz",
            "KOTAK": "Kotak General Insurance",
            "TATA_AIG": "Tata AIG",
          }
          
          const insurerName = insurerCodeMap[prevPolicy.insurerCode] || prevPolicy.insurerCode || ""
          const policyNumber = prevPolicy.policyNumber || ""
          
          // Format dates from DD-MM-YYYY or DD/MM/YYYY to YYYY-MM-DD for input[type="date"]
          const formatDateForInput = (dateStr: string) => {
            if (!dateStr) return ""
            try {
              // Try DD-MM-YYYY or DD/MM/YYYY format
              const parts = dateStr.split(/[-\/]/)
              if (parts.length === 3) {
                const [day, month, year] = parts
                return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
              }
              return dateStr
            } catch {
              return dateStr
            }
          }
          
          const odExpiryDate = formatDateForInput(prevPolicy.validTill || "")
          const tpExpiryDate = formatDateForInput(prevPolicy.tpExpiryDate || prevPolicy.validTill || "")
          
          // Use same details for both OD and TP
          initialOdPolicy = {
            insurer: insurerName,
            expiryDate: odExpiryDate,
            policyNumber: policyNumber,
          }
          
          initialTpPolicy = {
            insurer: insurerName,
            expiryDate: tpExpiryDate,
            policyNumber: policyNumber,
          }
        }
        
        setData(parsed)
        setCustomer({ ...initialCustomer, ...(parsed.customer || {}) })
        setVehicle(parsed.vehicle || { regNumber: "" })
        setPolicyType(parsed.previousPolicy?.policyType || "comprehensive")
        setOdPolicy({ ...initialOdPolicy, ...(parsed.previousPolicy?.odPolicy || {}) })
        setTpPolicy({ ...initialTpPolicy, ...(parsed.previousPolicy?.tpPolicy || {}) })
      } else {
        router.push("/plans")
      }
    } catch {
      router.push("/plans")
    }
  }, [router])

  const price = useMemo(() => {
    const bd = (data as any)?.plan?.breakdown
    if (bd) {
      const { base = 0, addons = 0, ncb = 0, discount = 0, subtotal = 0, gst = 0, total = 0 } = bd
      return { base, addons, ncb, discount, subtotal, gst, total }
    }
    const total = Number((data as any)?.plan?.price || 0)
    return { base: total, addons: 0, ncb: 0, discount: 0, subtotal: total, gst: 0, total }
  }, [data])

  const hasPersonalAccident = useMemo(() => {
    return data?.addons?.includes("pa-cover") || false
  }, [data])

  function validateIDNumber(idType: IDType | undefined, idNumber: string): boolean {
    if (!idType || !idNumber) return false
    
    switch (idType) {
      case "pan":
        // PAN: 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F)
        return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(idNumber)
      case "aadhaar":
        // Aadhaar: 12 digits
        return /^[0-9]{12}$/.test(idNumber.replace(/\s/g, ""))
      case "passport":
        // Passport: 1 letter followed by 7 digits (e.g., A1234567)
        return /^[A-Z]{1}[0-9]{7}$/.test(idNumber)
      case "voter-id":
        // Voter ID: 3 letters followed by 7 digits (e.g., ABC1234567)
        return /^[A-Z]{3}[0-9]{7}$/.test(idNumber)
      default:
        return false
    }
  }

  async function fetchCustomerDetails() {
    const { fullName, dateOfBirth, gender, idType, idNumber } = customer
    
    // Validate required fields
    if (!fullName || !dateOfBirth || !idType || !idNumber || !gender) {
      alert("Please fill all required fields")
      return
    }

    if (!validateIDNumber(idType, idNumber)) {
      alert("Invalid ID number format")
      return
    }

    // Get plan and lead details from localStorage
    const planData = data?.plan
    if (!planData) {
      alert("Plan information not found. Please go back to plans page.")
      return
    }

    // Get clientLeadId from localStorage (stored from lead creation API)
    let clientLeadId = null
    try {
      const leadDataStr = localStorage.getItem('lead.data')
      if (leadDataStr) {
        const leadData = JSON.parse(leadDataStr)
        clientLeadId = leadData.clientLeadId
      }
    } catch (e) {
      console.error('Failed to get lead data:', e)
    }

    // Get quoteId from the quote response (stored in localStorage)
    let quoteId = null
    try {
      const quotesStorageStr = localStorage.getItem('quotes.ids')
      if (quotesStorageStr) {
        const quotesStorage = JSON.parse(quotesStorageStr)
        // Get the quoteId based on plan type
        const planType = planData.planType
        if (planType === 'comprehensive') {
          quoteId = quotesStorage.comprehensive
        } else if (planType === 'own-damage') {
          quoteId = quotesStorage.ownDamage
        } else if (planType === 'third-party') {
          quoteId = quotesStorage.thirdParty
        }
      }
    } catch (e) {
      console.error('Failed to get quote IDs:', e)
    }

    // Validate we have all required IDs
    if (!clientLeadId) {
      alert("Lead information not found. Please try again from the vehicle page.")
      return
    }

    if (!quoteId) {
      alert("Quote information not found. Please try again from the plans page.")
      return
    }

    if (!planData.quotePlanId) {
      alert("Plan ID not found. Please select a plan again.")
      return
    }

    if (!planData.insurerCode) {
      alert("Insurer information not found. Please select a plan again.")
      return
    }

    console.log('📋 CKYC Request IDs:', {
      clientLeadId,
      quoteId,
      quotePlanId: planData.quotePlanId,
      insurerCode: planData.insurerCode,
    })

    setIsLoadingCustomer(true)
    
    try {
      // Convert date to DD/MM/YYYY format for API
      const dobFormatted = dateOfBirth ? format(new Date(dateOfBirth), "dd/MM/yyyy") : ""
      
      // Map idType to API format
      const idTypeMap: Record<string, string> = {
        "pan": "PAN",
        "aadhaar": "AADHAAR",
        "passport": "PASSPORT",
        "voter-id": "VOTER_ID",
      }
      
      // Prepare CKYC API request
      const ckycPayload = {
        clientLeadId: clientLeadId,
        quoteId: quoteId,
        quotePlanId: planData.quotePlanId,
        insurerCode: planData.insurerCode,
        customerDetails: {
          fullName: fullName.trim(),
          dobOrDoi: dobFormatted,
          gender: gender,
          idType: idTypeMap[idType] || "PAN",
          idNumber: idNumber.trim(),
        },
      }
      
      console.log('🔐 Calling CKYC verification API...')
      
      // Call CKYC API
      const response = await fetch('/api/ckyc/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ckycPayload),
      })
      
      const result = await response.json()
      
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'CKYC verification failed')
      }
      
      console.log('✅ CKYC verification successful:', result)
      
      // Extract customer details from CKYC response
      const ckycDetails = result.customerCKYCDetails
      
      if (ckycDetails) {
        // Parse masked email and phone
        const email = ckycDetails.email?.replace(/\*/g, '') || ""
        const phone = ckycDetails.mobileNumber?.replace(/\*/g, '') || ""
        
        // Parse address - split by comma
        const addressParts = ckycDetails.address?.split(',') || []
        const address1 = addressParts[0]?.trim() || ""
        const address2 = addressParts.slice(1).join(', ').trim() || ""
        
        // Update customer with CKYC details
        setCustomer(prev => ({
          ...prev,
          fullName: ckycDetails.fullName || prev.fullName,
          dateOfBirth: prev.dateOfBirth, // Keep user-provided DOB
          gender: ckycDetails.gender || prev.gender,
          email: email || prev.email,
          phone: phone || prev.phone,
          address1: address1 || prev.address1,
          address2: address2 || prev.address2,
          // City, state, zip will be filled manually by user if not in CKYC
        }))
        
        // Store CKYC details for later use
        localStorage.setItem('customer.ckyc', JSON.stringify(result))
      }
      
      // Move to complete step
      setStep("complete")
      
    } catch (error: any) {
      console.error('❌ CKYC verification error:', error)
      alert(error.message || "Failed to verify customer details. Please try again.")
    } finally {
      setIsLoadingCustomer(false)
    }
  }

  function saveVehicleEdits() {
    if (!data) return
    const next: CheckoutPayload = {
      ...data,
      vehicle,
    }
    try {
      localStorage.setItem("selectedCheckout", JSON.stringify(next))
      setData(next)
      setIsEditingVehicle(false)
    } catch {
      alert("Failed to save vehicle details. Please try again.")
    }
  }

  function handleContinue() {
    if (!data) return

    // Validate required fields
    if (!customer.fullName || !customer.dateOfBirth || !customer.idType || !customer.idNumber || !customer.email || !customer.phone) {
      alert("Please fill all required customer details")
      return
    }
    if (!vehicle.regNumber || !vehicle.make || !vehicle.model || !vehicle.year || !vehicle.engineNumber || !vehicle.chassisNumber) {
      alert("Please fill all required vehicle details")
      return
    }

    // Validate nominee if Personal Accident is selected
    if (hasPersonalAccident) {
      if (!nominee.fullName || !nominee.relationship || !nominee.dateOfBirth) {
        alert("Please fill all required nominee details")
        return
      }
    }

    const next: CheckoutPayload = {
      ...data,
      customer,
      vehicle,
      previousPolicy: { policyType, odPolicy, tpPolicy },
    }
    try {
      localStorage.setItem("selectedCheckout", JSON.stringify(next))
      setData(next)
      setShowRazorpay(true)
    } catch (error) {
      alert("Failed to save data. Please try again.")
    }
  }

  if (!data) {
    return (
      <main className="container mx-auto max-w-7xl p-4">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="inline-block p-4 rounded-full bg-primary/10 mb-4">
              <Shield className="size-8 text-primary animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Loading Proposal Form</h1>
            <p className="text-muted-foreground">Please wait...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-background to-muted/20">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-20 pointer-events-none" />
      
      {/* Background Illustrations */}
      <BackgroundIllustration variant="payment" />
      
      {/* Header */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-background/95 border-b shadow-sm">
        <div className="container mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent shadow-md">
              <Shield className="size-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-lg">Insurance Proposal</div>
              <div className="text-xs text-muted-foreground">Complete your details to proceed</div>
            </div>
          </div>
          <Button variant="outline" onClick={() => router.back()} className="gap-2" size="sm">
            ← Back to Plans
          </Button>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-6">
        {/* Page Header */}
        <header className="mb-6 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Complete Your <span className="gradient-text">Proposal</span>
          </h1>
          <p className="text-muted-foreground">Please provide accurate details for your insurance policy</p>
        </header>

        {/* Basic Customer Details Dialog */}
        <Dialog open={step === "basic"} onOpenChange={() => {}}>
          <DialogContent 
            className="sm:max-w-[460px] border-border/50" 
            onInteractOutside={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <div className="flex items-center gap-3 mb-1">
                <div className="p-2.5 rounded-lg bg-gradient-to-br from-primary to-accent">
                  <User className="size-5 text-white" />
                </div>
                <div className="text-left">
                  <DialogTitle className="text-lg">Customer Verification</DialogTitle>
                  <DialogDescription className="text-xs mt-0.5">
                    Provide your basic details to continue
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="grid gap-3.5 mt-2">
              <Field label="Full Name" required>
                <Input
                  placeholder="Enter full name"
                  value={customer.fullName || ""}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                />
              </Field>
              
              <Field label="Date of Birth" required>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={`w-full justify-start text-left font-normal ${!customer.dateOfBirth && "text-muted-foreground"}`}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {customer.dateOfBirth ? format(new Date(customer.dateOfBirth), "PPP") : "Pick a date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={customer.dateOfBirth ? new Date(customer.dateOfBirth) : undefined}
                      onSelect={(date) => setCustomer({ ...customer, dateOfBirth: date ? format(date, "yyyy-MM-dd") : "" })}
                      initialFocus
                      captionLayout="dropdown-months"
                      fromYear={1950}
                      toYear={new Date().getFullYear()}
                    />
                  </PopoverContent>
                </Popover>
              </Field>
              
              <Field label="Gender" required>
                <Select
                  value={customer.gender || ""}
                  onValueChange={(value) => setCustomer({ ...customer, gender: value as "MALE" | "FEMALE" | "OTHER" })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              
              <Field label="ID Type" required>
                <Select
                  value={customer.idType || ""}
                  onValueChange={(value) => setCustomer({ ...customer, idType: value as IDType, idNumber: "" })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select ID Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pan">PAN Number</SelectItem>
                    <SelectItem value="aadhaar">Aadhaar Number</SelectItem>
                    <SelectItem value="passport">Passport</SelectItem>
                    <SelectItem value="voter-id">Voter ID</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              
              <Field label="ID Number" required>
                <Input
                  placeholder={
                    customer.idType === "pan" ? "ABCDE1234F" :
                    customer.idType === "aadhaar" ? "1234 5678 9012" :
                    customer.idType === "passport" ? "A1234567" :
                    customer.idType === "voter-id" ? "ABC1234567" :
                    "Select ID Type first"
                  }
                  value={customer.idNumber || ""}
                  onChange={(e) => setCustomer({ ...customer, idNumber: e.target.value.toUpperCase() })}
                  disabled={!customer.idType}
                />
              </Field>
            </div>

            <div className="flex gap-2.5 mt-4">
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="flex-1"
                disabled={isLoadingCustomer}
              >
                Cancel
              </Button>
              <Button
                onClick={fetchCustomerDetails}
                disabled={isLoadingCustomer}
                className="flex-1"
              >
                {isLoadingCustomer ? "Fetching..." : "Continue"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Main Grid Layout - Only show after basic details are fetched */}
        {step === "complete" && (
        <>
        <div className="grid lg:grid-cols-3 gap-6 animate-slide-up">
          {/* LEFT COLUMN - Forms */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* CUSTOMER DETAILS */}
            <section className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 rounded-xl bg-purple-500/10">
                  <User className="size-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Customer Details</h2>
                  <p className="text-xs text-muted-foreground">Primary policy holder information</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Full Name" required>
                  <Input value={customer.fullName || ""} disabled />
                </Field>
                <Field label="Date of Birth" required>
                  <Input type="date" value={customer.dateOfBirth || ""} disabled />
                </Field>
                <Field label="ID Type" required>
                  <Input value={customer.idType?.toUpperCase().replace("-", " ") || ""} disabled />
                </Field>
                <Field label="ID Number" required>
                  <Input value={customer.idNumber || ""} disabled />
                </Field>
                <Field label="Email" required>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={customer.email || ""}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  />
                </Field>
                <Field label="Phone" required>
                  <Input
                    placeholder="+91 XXXXX XXXXX"
                    value={customer.phone || ""}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  />
                </Field>
                <Field label="Address Line 1" required className="md:col-span-2">
                  <Input
                    placeholder="House/Flat No, Building Name"
                    value={customer.address1 || ""}
                    onChange={(e) => setCustomer({ ...customer, address1: e.target.value })}
                  />
                </Field>
                <Field label="Address Line 2" className="md:col-span-2">
                  <Input
                    placeholder="Street, Locality (Optional)"
                    value={customer.address2 || ""}
                    onChange={(e) => setCustomer({ ...customer, address2: e.target.value })}
                  />
                </Field>
                <Field label="City" required>
                  <Input
                    placeholder="City"
                    value={customer.city || ""}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  />
                </Field>
                <Field label="State" required>
                  <Input
                    placeholder="State"
                    value={customer.state || ""}
                    onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                  />
                </Field>
                <Field label="PIN Code" required>
                  <Input
                    placeholder="560001"
                    value={customer.zip || ""}
                    onChange={(e) => setCustomer({ ...customer, zip: e.target.value })}
                    maxLength={6}
                  />
                </Field>
              </div>
            </section>

            {/* VEHICLE DETAILS */}
            <section className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-6 shadow-lg">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-blue-500/10">
                    <Car className="size-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Vehicle Details</h2>
                    <p className="text-xs text-muted-foreground">Registered vehicle information</p>
                  </div>
                </div>
                {!isEditingVehicle ? (
                  <Button variant="outline" size="sm" onClick={() => setIsEditingVehicle(true)} className="gap-2">
                    <Edit2 className="size-3.5" />
                    Edit
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={saveVehicleEdits}
                      className="gap-1.5"
                    >
                      <Save className="size-3.5" />
                      Save
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => {
                      if (data.vehicle) {
                        setVehicle(data.vehicle)
                      }
                      setIsEditingVehicle(false)
                    }}>
                      <X className="size-4" />
                    </Button>
                  </div>
                )}
              </div>

              {!isEditingVehicle ? (
                <>
                  <div className="grid md:grid-cols-3 gap-4">
                    <InfoField label="Registration" value={vehicle.regNumber} primary className="md:col-span-3" />
                    <InfoField label="Make" value={vehicle.make} />
                    <InfoField label="Model" value={vehicle.model} />
                    <InfoField label="Year" value={vehicle.year} />
                    <InfoField label="Variant" value={vehicle.variant} className="md:col-span-3" />
                    <InfoField label="Engine Number" value={vehicle.engineNumber} />
                    <InfoField label="Chassis Number" value={vehicle.chassisNumber} className="md:col-span-2" />
                  </div>
                  <p className="mt-4 text-xs text-muted-foreground flex items-center gap-2">
                    <Lock className="size-3" />
                    Vehicle details are verified from RTO records
                  </p>
                </>
              ) : (
                <div className="grid md:grid-cols-3 gap-4">
                  <Field label="Registration Number" required className="md:col-span-3">
                    <Input
                      placeholder="KA01AB1234"
                      value={vehicle.regNumber || ""}
                      onChange={(e) => setVehicle({ ...vehicle, regNumber: e.target.value.toUpperCase() })}
                    />
                  </Field>
                  <Field label="Make" required>
                    <Input
                      placeholder="Honda"
                      value={vehicle.make || ""}
                      onChange={(e) => setVehicle({ ...vehicle, make: e.target.value })}
                    />
                  </Field>
                  <Field label="Model" required>
                    <Input
                      placeholder="City"
                      value={vehicle.model || ""}
                      onChange={(e) => setVehicle({ ...vehicle, model: e.target.value })}
                    />
                  </Field>
                  <Field label="Year" required>
                    <Input
                      placeholder="2019"
                      value={vehicle.year || ""}
                      onChange={(e) => setVehicle({ ...vehicle, year: e.target.value })}
                      maxLength={4}
                    />
                  </Field>
                  <Field label="Variant" className="md:col-span-3">
                    <Input
                      placeholder="VX CVT"
                      value={vehicle.variant || ""}
                      onChange={(e) => setVehicle({ ...vehicle, variant: e.target.value })}
                    />
                  </Field>
                  <Field label="Engine Number" required>
                    <Input
                      placeholder="HN45678912"
                      value={vehicle.engineNumber || ""}
                      onChange={(e) => setVehicle({ ...vehicle, engineNumber: e.target.value.toUpperCase() })}
                    />
                  </Field>
                  <Field label="Chassis Number" required className="md:col-span-2">
                    <Input
                      placeholder="MA3EW51S08C123456"
                      value={vehicle.chassisNumber || ""}
                      onChange={(e) => setVehicle({ ...vehicle, chassisNumber: e.target.value.toUpperCase() })}
                    />
                  </Field>
                </div>
              )}
            </section>

            {/* PREVIOUS POLICY */}
            <section className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 rounded-xl bg-purple-500/10">
                  <FileText className="size-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Previous Policy</h2>
                  <p className="text-xs text-muted-foreground">Existing insurance details</p>
                </div>
              </div>

              <div className="mb-4 flex gap-3">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="policyType"
                    checked={policyType === "comprehensive"}
                    onChange={() => setPolicyType("comprehensive")}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Comprehensive</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="policyType"
                    checked={policyType === "third-party"}
                    onChange={() => setPolicyType("third-party")}
                    className="w-4 h-4"
                  />
                  <span className="text-sm">Third-Party</span>
                </label>
              </div>
              
              {policyType === "comprehensive" && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="text-sm font-semibold text-primary mb-2">Own Damage (OD)</div>
                    <Field label="Previous Insurer">
                      <Input
                        value={odPolicy.insurer || ""}
                        onChange={(e) => setOdPolicy({ ...odPolicy, insurer: e.target.value })}
                      />
                    </Field>
                    <Field label="Expiry Date">
                      <Input
                        type="date"
                        value={odPolicy.expiryDate || ""}
                        onChange={(e) => setOdPolicy({ ...odPolicy, expiryDate: e.target.value })}
                      />
                    </Field>
                    <Field label="Policy Number">
                      <Input
                        value={odPolicy.policyNumber || ""}
                        onChange={(e) => setOdPolicy({ ...odPolicy, policyNumber: e.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="space-y-3">
                    <div className="text-sm font-semibold text-primary mb-2">Third-Party (TP)</div>
                    <Field label="Previous Insurer">
                      <Input
                        value={tpPolicy.insurer || ""}
                        onChange={(e) => setTpPolicy({ ...tpPolicy, insurer: e.target.value })}
                      />
                    </Field>
                    <Field label="Expiry Date">
                      <Input
                        type="date"
                        value={tpPolicy.expiryDate || ""}
                        onChange={(e) => setTpPolicy({ ...tpPolicy, expiryDate: e.target.value })}
                      />
                    </Field>
                    <Field label="Policy Number">
                      <Input
                        value={tpPolicy.policyNumber || ""}
                        onChange={(e) => setTpPolicy({ ...tpPolicy, policyNumber: e.target.value })}
                      />
                    </Field>
                  </div>
                </div>
              )}
              
              {policyType === "third-party" && (
                <div className="space-y-3">
                  <Field label="Previous Insurer">
                    <Input
                      value={tpPolicy.insurer || ""}
                      onChange={(e) => setTpPolicy({ ...tpPolicy, insurer: e.target.value })}
                    />
                  </Field>
                  <Field label="Expiry Date">
                    <Input
                      type="date"
                      value={tpPolicy.expiryDate || ""}
                      onChange={(e) => setTpPolicy({ ...tpPolicy, expiryDate: e.target.value })}
                    />
                  </Field>
                  <Field label="Policy Number">
                    <Input
                      value={tpPolicy.policyNumber || ""}
                      onChange={(e) => setTpPolicy({ ...tpPolicy, policyNumber: e.target.value })}
                    />
                  </Field>
                </div>
              )}
            </section>

            {/* NOMINEE DETAILS - Only if Personal Accident is selected */}
            {hasPersonalAccident && (
              <section className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-6 shadow-lg">
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2 rounded-xl bg-green-500/10">
                    <User className="size-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Nominee Details</h2>
                    <p className="text-xs text-muted-foreground">Required for Personal Accident Cover</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <Field label="Nominee Full Name" required>
                    <Input
                      placeholder="Enter nominee name"
                      value={nominee.fullName || ""}
                      onChange={(e) => setNominee({ ...nominee, fullName: e.target.value })}
                    />
                  </Field>
                  <Field label="Relationship" required>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={nominee.relationship || ""}
                      onChange={(e) => setNominee({ ...nominee, relationship: e.target.value })}
                    >
                      <option value="">Select Relationship</option>
                      <option value="spouse">Spouse</option>
                      <option value="parent">Parent</option>
                      <option value="child">Child</option>
                      <option value="sibling">Sibling</option>
                      <option value="other">Other</option>
                    </select>
                  </Field>
                  <Field label="Date of Birth" required>
                    <Input
                      type="date"
                      value={nominee.dateOfBirth || ""}
                      onChange={(e) => setNominee({ ...nominee, dateOfBirth: e.target.value })}
                    />
                  </Field>
                  <Field label="Phone Number">
                    <Input
                      placeholder="+91 XXXXX XXXXX"
                      value={nominee.phone || ""}
                      onChange={(e) => setNominee({ ...nominee, phone: e.target.value })}
                    />
                  </Field>
                </div>
              </section>
            )}

          </div>

          {/* RIGHT COLUMN - Plan Summary (Sticky) */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 space-y-6">
              {/* PLAN SUMMARY */}
              <section className="rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-card to-accent/5 backdrop-blur-sm p-6 shadow-xl">
                <div className="flex items-center gap-2 mb-5">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20">
                    <Shield className="size-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Plan Summary</h2>
                    <p className="text-xs text-muted-foreground">Your selected coverage</p>
                  </div>
                </div>

                {/* Insurer Card */}
                <div className="mb-5 p-4 rounded-xl bg-card border border-border/50 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-lg blur-sm" />
                      <img
                        src="/insurer-logo.jpg"
                        alt={`${(data as any).plan?.insurer || "Insurer"} logo`}
                        className="relative size-12 rounded-lg border-2 border-border/50"
                      />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-base">{(data as any).plan?.insurer || "ICICI Lombard"}</div>
                      <div className="text-xs text-muted-foreground">{(data as any).plan?.planType || "Comprehensive"}</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-lg bg-muted/50">
                      <div className="text-muted-foreground mb-0.5">IDV</div>
                      <div className="font-semibold">₹{Number((data as any).plan?.idv || 0).toLocaleString()}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/50">
                      <div className="text-muted-foreground mb-0.5">Garages</div>
                      <div className="font-semibold">{Number((data as any).plan?.garages || 0).toLocaleString()}</div>
                    </div>
                  </div>
                  
                  <div className="mt-2 flex items-center gap-2 text-xs">
                    <CheckCircle2 className="size-3.5 text-green-600" />
                    <span className="text-green-600 font-semibold">{Number((data as any).plan?.settlementRatio || 95)}% Claim Settlement</span>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Base Premium</span>
                    <span className="font-medium">₹{price.base.toLocaleString()}</span>
                  </div>
                  {price.addons > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Add-ons</span>
                      <span className="font-medium text-blue-600">+ ₹{price.addons.toLocaleString()}</span>
                    </div>
                  )}
                  {price.ncb > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">NCB Discount</span>
                      <span className="font-medium text-green-600">− ₹{price.ncb.toLocaleString()}</span>
                    </div>
                  )}
                  {price.discount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Special Discount</span>
                      <span className="font-medium text-green-600">− ₹{price.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="border-t border-border/50 pt-2.5 flex items-center justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">₹{price.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">GST (18%)</span>
                    <span className="font-medium">+ ₹{price.gst.toLocaleString()}</span>
                  </div>
                  <div className="border-t-2 border-primary/20 pt-3 flex items-center justify-between">
                    <span className="font-bold">Total Amount</span>
                    <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      ₹{price.total.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Add-ons if any */}
                {data.addons && data.addons.length > 0 && (
                  <div className="mt-5">
                    <button
                      onClick={() => setShowAddons(!showAddons)}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Shield className="size-4 text-primary" />
                        <span className="text-sm font-semibold text-primary">
                          Selected Add-ons ({data.addons.length})
                        </span>
                      </div>
                      {showAddons ? (
                        <ChevronUp className="size-4 text-primary" />
                      ) : (
                        <ChevronDown className="size-4 text-primary" />
                      )}
                    </button>
                    
                    {showAddons && (
                      <div className="mt-2 space-y-2">
                        {data.addons.map((addonKey: string, idx: number) => {
                          const addon = ADDONS[addonKey]
                          if (!addon) return null
                          return (
                            <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 border border-border/50 animate-slide-up">
                              <div className="flex-1">
                                <div className="text-xs font-medium">{addon.name}</div>
                                <div className="text-[10px] text-muted-foreground line-clamp-1">{addon.description}</div>
                              </div>
                              <div className="ml-2 text-xs font-bold text-primary">₹{addon.price}</div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>

        {/* Sticky CTA at Bottom - Full Width */}
        <div className="sticky bottom-0 mt-8 pb-6">
          <div className="rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 p-6 md:p-8 shadow-lg backdrop-blur-sm">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-green-500" />
                  <p className="font-semibold text-lg">Review Your Details</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Please ensure all information is accurate before proceeding to payment.
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Shield className="size-3" />
                  <span>Your data is encrypted and secure</span>
                </div>
              </div>
                <div className="w-full md:w-auto flex gap-3">
                  <Button 
                    size="lg"
                    variant="outline"
                    className="w-full md:w-auto h-11 font-bold text-base px-8" 
                    onClick={() => router.back()}
                  >
                    ← Back
                  </Button>
                  <Button 
                    size="lg"
                    className="w-full md:w-auto h-11 shadow-glow font-bold text-base px-8" 
                    onClick={handleContinue}
                  >
                    Proceed to Payment →
                  </Button>
                </div>
            </div>
          </div>
        </div>
        </>
        )}
      </div>

      {/* Razorpay Payment Popup */}
      <RazorpayPopup
        open={showRazorpay}
        onOpenChange={setShowRazorpay}
        amount={price.total}
        planName={(data as any)?.plan?.insurer || "Insurance Plan"}
      />
    </main>
  )
}

// Helper Components
function Field({ label, children, required, className }: { label: string; children: React.ReactNode; required?: boolean; className?: string }) {
  return (
    <label className={`grid gap-1.5 ${className || ""}`}>
      <span className="text-sm font-medium text-muted-foreground">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  )
}

function InfoField({ label, value, primary, className }: { label: string; value?: string; primary?: boolean; className?: string }) {
  return (
    <div className={`${className || ""}`}>
      <div className="text-xs text-muted-foreground mb-1">
        <span>{label}</span>
      </div>
      <div className={`${primary ? "text-base font-bold" : "text-sm font-medium"}`}>
        {value || "—"}
      </div>
    </div>
  )
}

