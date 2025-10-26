"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { RazorpayPopup } from "@/components/razorpay-popup"
import { BackgroundIllustration } from "@/components/background-illustration"
import { Shield, Lock, CheckCircle2, TrendingUp, User, Car, FileText, Edit2, Save, X, Calendar, CreditCard, Phone, Mail, MapPin, Hash, ChevronDown, ChevronUp } from "lucide-react"
import { ADDONS } from "@/components/addons-panel"

type Customer = {
  fullName?: string
  email?: string
  phone?: string
  pan?: string
  address1?: string
  address2?: string
  city?: string
  state?: string
  zip?: string
}

type PreviousPolicyType = "comprehensive" | "third-party"

type PolicyDetails = {
  insurer?: string
  expiryDate?: string
  policyNumber?: string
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

export default function PaymentPage() {
  const router = useRouter()
  const [data, setData] = useState<CheckoutPayload | null>(null)
  const [customer, setCustomer] = useState<Customer>({})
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
  const [isEditingCustomer, setIsEditingCustomer] = useState(false)
  const [isEditingVehicle, setIsEditingVehicle] = useState(false)
  const [isEditingPolicy, setIsEditingPolicy] = useState(false)
  const [showRazorpay, setShowRazorpay] = useState(false)
  const [showAddons, setShowAddons] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem("selectedCheckout")
      if (raw) {
        const parsed: CheckoutPayload = JSON.parse(raw)
        const defaultCustomer: Customer = {
          fullName: "John Doe",
          email: "john.doe@example.com",
          phone: "+91 98765 43210",
          pan: "ABCDE1234F",
          address1: "221B Baker Street",
          address2: "Kensington",
          city: "Bengaluru",
          state: "Karnataka",
          zip: "560001",
        }
        const defaultOD: PolicyDetails = {
          insurer: "ICICI Lombard",
          expiryDate: "2026-03-31",
          policyNumber: "OD-1234-5678",
        }
        const defaultTP: PolicyDetails = {
          insurer: "ICICI Lombard",
          expiryDate: "2026-03-31",
          policyNumber: "TP-8765-4321",
        }
        const defaultVehicle: Vehicle = {
            regNumber: "KA01AB1234",
            make: "Honda",
            model: "City",
            variant: "VX CVT",
            year: "2019",
          engineNumber: "HN45678912",
          chassisNumber: "MA3EW51S08C123456",
        }
        setData({
          ...parsed,
          vehicle: { ...defaultVehicle, ...(parsed.vehicle || {}) },
        })
        setCustomer({ ...defaultCustomer, ...(parsed.customer || {}) })
        setVehicle({ ...defaultVehicle, ...(parsed.vehicle || {}) })
        setPolicyType(parsed.previousPolicy?.policyType || "comprehensive")
        setOdPolicy({ ...defaultOD, ...(parsed.previousPolicy?.odPolicy || {}) })
        setTpPolicy({ ...defaultTP, ...(parsed.previousPolicy?.tpPolicy || {}) })
      }
    } catch {}
  }, [])

  const price = useMemo(() => {
    const bd = (data as any)?.plan?.breakdown
    if (bd) {
      const { base = 0, addons = 0, ncb = 0, discount = 0, subtotal = 0, gst = 0, total = 0 } = bd
      return { base, addons, ncb, discount, subtotal, gst, total }
    }
    const total = Number((data as any)?.plan?.price || 0)
    return { base: total, addons: 0, ncb: 0, discount: 0, subtotal: total, gst: 0, total }
  }, [data])

  function saveCustomerEdits() {
    if (!data) return
    const next: CheckoutPayload = {
      ...data,
      customer,
    }
    try {
      localStorage.setItem("selectedCheckout", JSON.stringify(next))
      setIsEditingCustomer(false)
    } catch {}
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
    } catch {}
  }

  function savePolicyEdits() {
    if (!data) return
    const next: CheckoutPayload = {
      ...data,
      previousPolicy: { policyType, odPolicy, tpPolicy },
    }
    try {
      localStorage.setItem("selectedCheckout", JSON.stringify(next))
      setIsEditingPolicy(false)
    } catch {}
  }

  if (!data) {
    return (
      <main className="container mx-auto max-w-7xl p-4">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="inline-block p-4 rounded-full bg-primary/10 mb-4">
              <Shield className="size-8 text-primary animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Loading Payment Details</h1>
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
              <div className="font-bold text-lg">Secure Checkout</div>
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <Lock className="size-3" />
                <span>256-bit SSL Encrypted</span>
              </div>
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
                Complete Your <span className="gradient-text">Purchase</span>
              </h1>
          <p className="text-muted-foreground">Please review and confirm your details before proceeding to payment</p>
        </header>

        {/* Main Grid Layout: Left (Customer focused) + Right (Plan Summary) */}
        <div className="grid lg:grid-cols-3 gap-6 animate-slide-up">
          {/* LEFT COLUMN - Priority Content */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* CUSTOMER DETAILS - Priority #1 */}
            <section className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-6 shadow-lg">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-purple-500/10">
                    <User className="size-5 text-purple-600" />
                </div>
                <div>
                    <h2 className="text-lg font-bold">Customer Details</h2>
                    <p className="text-xs text-muted-foreground">Primary policy holder information</p>
                  </div>
                </div>
              {!isEditingCustomer ? (
                  <Button variant="outline" size="sm" onClick={() => setIsEditingCustomer(true)} className="gap-2">
                    <Edit2 className="size-3.5" />
                  Edit
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                      variant="default"
                    size="sm"
                      onClick={saveCustomerEdits}
                      className="gap-1.5"
                    >
                      <Save className="size-3.5" />
                    Save
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingCustomer(false)}>
                      <X className="size-4" />
                  </Button>
                </div>
              )}
            </div>

            {!isEditingCustomer ? (
                <div className="grid md:grid-cols-2 gap-4">
                  <InfoField icon={<User className="size-4" />} label="Full Name" value={customer.fullName} />
                  <InfoField icon={<Mail className="size-4" />} label="Email" value={customer.email} />
                  <InfoField icon={<Phone className="size-4" />} label="Phone" value={customer.phone} />
                  <InfoField icon={<CreditCard className="size-4" />} label="PAN Number" value={customer.pan} />
                  <InfoField icon={<MapPin className="size-4" />} label="Address" value={customer.address1} className="md:col-span-2" />
                  {customer.address2 && <InfoField icon={<MapPin className="size-4" />} label="Address Line 2" value={customer.address2} className="md:col-span-2" />}
                  <InfoField icon={<MapPin className="size-4" />} label="City" value={customer.city} />
                  <InfoField icon={<MapPin className="size-4" />} label="State" value={customer.state} />
                  <InfoField icon={<Hash className="size-4" />} label="PIN Code" value={customer.zip} />
              </div>
            ) : (
                <div className="grid md:grid-cols-2 gap-4">
                  <Field label="Full Name" required>
                  <Input
                      placeholder="Enter full name"
                    value={customer.fullName || ""}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  />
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
                  <Field label="PAN Number" required>
                    <Input
                      placeholder="ABCDE1234F"
                      value={customer.pan || ""}
                      onChange={(e) => setCustomer({ ...customer, pan: e.target.value.toUpperCase() })}
                      maxLength={10}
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
              )}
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
                  <Button variant="outline" size="sm" onClick={() => {
                    if (data.vehicle) {
                      setVehicle(data.vehicle)
                    }
                    setIsEditingVehicle(true)
                  }} className="gap-2">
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
                    <InfoField label="Registration" value={data.vehicle?.regNumber} primary className="md:col-span-3" />
                    <InfoField label="Make" value={data.vehicle?.make} />
                    <InfoField label="Model" value={data.vehicle?.model} />
                    <InfoField label="Year" value={data.vehicle?.year} />
                    <InfoField label="Variant" value={data.vehicle?.variant} className="md:col-span-3" />
                    <InfoField label="Engine Number" value={data.vehicle?.engineNumber} />
                    <InfoField label="Chassis Number" value={data.vehicle?.chassisNumber} className="md:col-span-2" />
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
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-purple-500/10">
                    <FileText className="size-5 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Previous Policy</h2>
                    <p className="text-xs text-muted-foreground">Existing insurance details</p>
                  </div>
                </div>
              {!isEditingPolicy ? (
                  <Button variant="outline" size="sm" onClick={() => setIsEditingPolicy(true)} className="gap-2">
                    <Edit2 className="size-3.5" />
                  Edit
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                      variant="default"
                    size="sm"
                      onClick={savePolicyEdits}
                      className="gap-1.5"
                    >
                      <Save className="size-3.5" />
                    Save
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingPolicy(false)}>
                      <X className="size-4" />
                  </Button>
                </div>
              )}
            </div>

            {!isEditingPolicy ? (
              <>
                  <div className="mb-4">
                    <Badge variant="outline" className="font-medium capitalize">
                      {policyType.replace("-", " ")} Policy
                    </Badge>
                </div>
                {policyType === "comprehensive" ? (
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-3">
                        <div className="text-sm font-semibold text-primary">Own Damage (OD)</div>
                        <InfoField label="Insurer" value={odPolicy.insurer} />
                        <InfoField label="Expiry Date" value={odPolicy.expiryDate} />
                        <InfoField label="Policy Number" value={odPolicy.policyNumber} />
                      </div>
                      <div className="space-y-3">
                        <div className="text-sm font-semibold text-primary">Third-Party (TP)</div>
                        <InfoField label="Insurer" value={tpPolicy.insurer} />
                        <InfoField label="Expiry Date" value={tpPolicy.expiryDate} />
                        <InfoField label="Policy Number" value={tpPolicy.policyNumber} />
                    </div>
                  </div>
                ) : (
                    <div className="space-y-3">
                      <InfoField label="Previous Insurer" value={tpPolicy.insurer} />
                      <InfoField label="Expiry Date" value={tpPolicy.expiryDate} />
                      <InfoField label="Policy Number" value={tpPolicy.policyNumber} />
                  </div>
                )}
              </>
            ) : (
              <>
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
              </>
            )}
            </section>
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

                {/* Payment CTA Card */}
                <div className="mt-6 rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 p-5 shadow-lg backdrop-blur-sm">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="size-5 text-green-500" />
                        <p className="font-semibold text-base">Ready to Complete Payment</p>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Secure your vehicle with comprehensive insurance coverage from a trusted provider.
                      </p>
                    </div>
                    
                    {/* Trust Indicators */}
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Lock className="size-3" />
                        <span>256-bit SSL Encrypted Payment</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <TrendingUp className="size-3" />
                        <span>Instant Policy Activation</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Shield className="size-3" />
                        <span>IRDAI Approved Insurer</span>
                      </div>
                    </div>

                    {/* Pay Button */}
            <Button 
              size="lg"
                      className="w-full h-11 shadow-glow font-bold text-base" 
              onClick={() => setShowRazorpay(true)}
            >
                      <Lock className="size-4 mr-2" />
                      Pay ₹{price.total.toLocaleString()} →
            </Button>
                  </div>
                </div>
              </section>
          </div>
        </div>
      </div>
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

function InfoField({ icon, label, value, primary, className }: { icon?: React.ReactNode; label: string; value?: string; primary?: boolean; className?: string }) {
  return (
    <div className={`${className || ""}`}>
      <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1.5">
        {icon}
        <span>{label}</span>
      </div>
      <div className={`${primary ? "text-base font-bold" : "text-sm font-medium"}`}>
        {value || "—"}
      </div>
    </div>
  )
}
