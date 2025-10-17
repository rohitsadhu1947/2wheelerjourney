"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { RazorpayPopup } from "@/components/razorpay-popup"
import { Shield, Lock, CheckCircle2, TrendingUp } from "lucide-react"

type Customer = {
  fullName?: string
  email?: string
  phone?: string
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

type CheckoutPayload = {
  plan: any
  addons: string[]
  vehicle: {
    regNumber: string
    make?: string
    model?: string
    variant?: string
    year?: string
  } | null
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
  const [policyType, setPolicyType] = useState<PreviousPolicyType>("comprehensive")
  const [odPolicy, setOdPolicy] = useState<PolicyDetails>({})
  const [tpPolicy, setTpPolicy] = useState<PolicyDetails>({})
  const [isEditingCustomer, setIsEditingCustomer] = useState(false)
  const [isEditingPolicy, setIsEditingPolicy] = useState(false)
  const [showRazorpay, setShowRazorpay] = useState(false)

  useEffect(() => {
    try {
      const raw = localStorage.getItem("selectedCheckout")
      if (raw) {
        const parsed: CheckoutPayload = JSON.parse(raw)
        const defaultCustomer: Customer = {
          fullName: "John Doe",
          email: "john.doe@example.com",
          phone: "+91 98765 43210",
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
        setData({
          ...parsed,
          vehicle: parsed.vehicle || {
            regNumber: "KA01AB1234",
            make: "Honda",
            model: "City",
            variant: "VX CVT",
            year: "2019",
          },
        })
        setCustomer({ ...defaultCustomer, ...(parsed.customer || {}) })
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

  function saveEdits() {
    if (!data) return
    const next: CheckoutPayload = {
      ...data,
      customer,
      previousPolicy: { policyType, odPolicy, tpPolicy },
    }
    try {
      localStorage.setItem("selectedCheckout", JSON.stringify(next))
      alert("Details saved")
    } catch {}
  }

  if (!data) {
    return (
      <main className="container mx-auto max-w-5xl p-4">
        <h1 className="text-2xl font-semibold">Proceed to Payment</h1>
        <p className="mt-2 text-muted-foreground">Loading selected plan…</p>
      </main>
    )
  }

  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-30 pointer-events-none" />
      
      {/* Trust Badge Header */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-background/80 border-b shadow-sm">
        <div className="container mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent shadow-md">
              <Shield className="size-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-lg">Secure Payment</div>
              <div className="text-xs text-muted-foreground flex items-center gap-2">
                <Lock className="size-3" />
                <span>Bank-level encryption</span>
              </div>
            </div>
          </div>
          <Button variant="outline" onClick={() => router.back()} className="gap-2">
            ← Back
          </Button>
        </div>
      </div>

      <div className="container mx-auto max-w-6xl p-4 md:p-6 mt-6">
        <header className="mb-8 animate-fade-in">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold">
                Complete Your <span className="gradient-text">Purchase</span>
              </h1>
              <p className="text-lg text-muted-foreground mt-2">Review your plan, vehicle, and details before payment.</p>
            </div>
          </div>
          
          {/* Trust Indicators */}
          <div className="flex flex-wrap gap-3 mt-4">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-green-500/10 border border-green-500/20">
              <CheckCircle2 className="size-4 text-green-500" />
              <span className="text-sm font-medium text-green-700 dark:text-green-400">Secure Payment</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20">
              <Shield className="size-4 text-primary" />
              <span className="text-sm font-medium text-primary">Protected Data</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-accent/10 border border-accent/20">
              <TrendingUp className="size-4 text-accent" />
              <span className="text-sm font-medium text-accent">Instant Activation</span>
            </div>
          </div>
        </header>

      <section className="grid gap-6 md:grid-cols-3 animate-slide-up">
        {/* Left: Plan + Vehicle */}
        <div className="md:col-span-2 grid gap-6">
          <div className="rounded-2xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95 backdrop-blur-sm p-6 shadow-lg hover-lift">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-gradient-to-br from-primary/20 to-accent/20">
                <Shield className="size-5 text-primary" />
              </div>
              Plan Summary
            </h2>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-muted/30">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl blur-sm" />
                  <img
                    src="/insurer-logo.jpg"
                    alt={`${(data as any).plan?.insurer || "Insurer"} logo`}
                    className="relative size-14 rounded-xl border-2 border-border/50 shadow-md"
                  />
                </div>
                <div>
                  <div className="font-bold text-lg">{(data as any).plan?.insurer || "ICICI Lombard"}</div>
                  <div className="text-sm text-muted-foreground space-y-0.5 mt-1">
                    <div>IDV: <span className="font-semibold">₹{Number((data as any).plan?.idv || 0).toLocaleString()}</span></div>
                    <div className="flex gap-3">
                      <span>Garages: <span className="font-semibold">{Number((data as any).plan?.garages || 0).toLocaleString()}</span></span>
                      <span>Settlement: <span className="font-semibold text-green-500">{Number((data as any).plan?.settlementRatio || 95)}%</span></span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                  ₹{price.total.toLocaleString()}
                </div>
                <div className="text-sm text-muted-foreground font-medium">incl. GST</div>
              </div>
            </div>

            <div className="mt-4 grid gap-2 text-sm">
              <Row k="Base premium" v={price.base} />
              <Row k="Add-ons" v={price.addons} prefix="+" />
              <Row k="NCB" v={price.ncb} prefix="−" positiveIsDiscount />
              <Row k="Discount" v={price.discount} prefix="−" positiveIsDiscount />
              <Row k="Subtotal" v={price.subtotal} bold />
              <Row k="GST" v={price.gst} prefix="+" />
              <Row k="Total" v={price.total} bold big />
            </div>
          </div>

          <div className="rounded-2xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95 backdrop-blur-sm p-6 shadow-lg hover-lift">
            <h2 className="text-xl font-bold mb-4">Vehicle Details</h2>
            <div className="mt-3 grid gap-3 md:grid-cols-2">
              <Field label="Registration Number">
                <Input disabled value={data.vehicle?.regNumber || ""} readOnly />
              </Field>
              <Field label="Make">
                <Input disabled value={data.vehicle?.make || ""} readOnly />
              </Field>
              <Field label="Model">
                <Input disabled value={data.vehicle?.model || ""} readOnly />
              </Field>
              <Field label="Variant">
                <Input disabled value={data.vehicle?.variant || ""} readOnly />
              </Field>
              <Field label="Year">
                <Input disabled value={data.vehicle?.year || ""} readOnly />
              </Field>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Vehicle details are derived from registration and cannot be edited here.
            </p>
          </div>
        </div>

        {/* Right: Customer + Previous Policy */}
        <div className="grid gap-6">
          <div className="rounded-2xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95 backdrop-blur-sm p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Customer Details</h2>
              {!isEditingCustomer ? (
                <Button variant="ghost" size="sm" onClick={() => setIsEditingCustomer(true)}>
                  Edit
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      saveEdits()
                      setIsEditingCustomer(false)
                    }}
                  >
                    Save
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingCustomer(false)}>
                    Cancel
                  </Button>
                </div>
              )}
            </div>
            {!isEditingCustomer ? (
              <div className="mt-3 grid gap-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Full name</span>
                  <span className="font-medium">{customer.fullName}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium">{customer.email}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Phone</span>
                  <span className="font-medium">{customer.phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Address line 1</span>
                  <span className="font-medium">{customer.address1}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Address line 2</span>
                  <span className="font-medium">{customer.address2}</span>
                </div>
                <div className="grid gap-2 md:grid-cols-3">
                  <div className="flex items-center justify-between md:block">
                    <span className="text-muted-foreground">City</span>
                    <div className="font-medium">{customer.city}</div>
                  </div>
                  <div className="flex items-center justify-between md:block">
                    <span className="text-muted-foreground">State</span>
                    <div className="font-medium">{customer.state}</div>
                  </div>
                  <div className="flex items-center justify-between md:block">
                    <span className="text-muted-foreground">ZIP</span>
                    <div className="font-medium">{customer.zip}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-3 grid gap-3">
                <Field label="Full name">
                  <Input
                    value={customer.fullName || ""}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                  />
                </Field>
                <Field label="Email">
                  <Input
                    type="email"
                    value={customer.email || ""}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  />
                </Field>
                <Field label="Phone">
                  <Input
                    value={customer.phone || ""}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  />
                </Field>
                <Field label="Address line 1">
                  <Input
                    value={customer.address1 || ""}
                    onChange={(e) => setCustomer({ ...customer, address1: e.target.value })}
                  />
                </Field>
                <Field label="Address line 2">
                  <Input
                    value={customer.address2 || ""}
                    onChange={(e) => setCustomer({ ...customer, address2: e.target.value })}
                  />
                </Field>
                <div className="grid gap-3 md:grid-cols-3">
                  <Field label="City">
                    <Input
                      value={customer.city || ""}
                      onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    />
                  </Field>
                  <Field label="State">
                    <Input
                      value={customer.state || ""}
                      onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                    />
                  </Field>
                  <Field label="ZIP">
                    <Input
                      value={customer.zip || ""}
                      onChange={(e) => setCustomer({ ...customer, zip: e.target.value })}
                    />
                  </Field>
                </div>
              </div>
            )}
          </div>

          <div className="rounded-2xl border-2 border-border/50 bg-gradient-to-br from-card to-card/95 backdrop-blur-sm p-6 shadow-lg">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Previous Policy</h2>
              {!isEditingPolicy ? (
                <Button variant="ghost" size="sm" onClick={() => setIsEditingPolicy(true)}>
                  Edit
                </Button>
              ) : (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      saveEdits()
                      setIsEditingPolicy(false)
                    }}
                  >
                    Save
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setIsEditingPolicy(false)}>
                    Cancel
                  </Button>
                </div>
              )}
            </div>
            {!isEditingPolicy ? (
              <>
                <div className="mt-3 text-sm">
                  <span className="text-muted-foreground">Policy type:</span>{" "}
                  <span className="font-medium capitalize">{policyType.replace("-", " ")}</span>
                </div>
                {policyType === "comprehensive" ? (
                  <div className="mt-4 grid gap-5">
                    <div>
                      <h3 className="mb-2 text-sm font-medium">Own Damage (OD)</h3>
                      <div className="grid gap-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Previous insurer</span>
                          <span className="font-medium">{odPolicy.insurer}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Expiry date</span>
                          <span className="font-medium">{odPolicy.expiryDate}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Policy number</span>
                          <span className="font-medium">{odPolicy.policyNumber}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h3 className="mb-2 text-sm font-medium">Third-party (TP)</h3>
                      <div className="grid gap-2 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Previous insurer</span>
                          <span className="font-medium">{tpPolicy.insurer}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Expiry date</span>
                          <span className="font-medium">{tpPolicy.expiryDate}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-muted-foreground">Policy number</span>
                          <span className="font-medium">{tpPolicy.policyNumber}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 grid gap-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Previous insurer</span>
                      <span className="font-medium">{tpPolicy.insurer}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Expiry date</span>
                      <span className="font-medium">{tpPolicy.expiryDate}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Policy number</span>
                      <span className="font-medium">{tpPolicy.policyNumber}</span>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="mt-3 flex gap-3">
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="policyType"
                      checked={policyType === "comprehensive"}
                      onChange={() => setPolicyType("comprehensive")}
                    />
                    <span>Comprehensive</span>
                  </label>
                  <label className="inline-flex items-center gap-2">
                    <input
                      type="radio"
                      name="policyType"
                      checked={policyType === "third-party"}
                      onChange={() => setPolicyType("third-party")}
                    />
                    <span>Third-party</span>
                  </label>
                </div>
                {policyType === "comprehensive" && (
                  <div className="mt-4 grid gap-5">
                    <div>
                      <h3 className="mb-2 text-sm font-medium">Own Damage (OD)</h3>
                      <div className="grid gap-3">
                        <Field label="Previous insurer">
                          <Input
                            value={odPolicy.insurer || ""}
                            onChange={(e) => setOdPolicy({ ...odPolicy, insurer: e.target.value })}
                          />
                        </Field>
                        <Field label="Expiry date">
                          <Input
                            type="date"
                            value={odPolicy.expiryDate || ""}
                            onChange={(e) => setOdPolicy({ ...odPolicy, expiryDate: e.target.value })}
                          />
                        </Field>
                        <Field label="Policy number">
                          <Input
                            value={odPolicy.policyNumber || ""}
                            onChange={(e) => setOdPolicy({ ...odPolicy, policyNumber: e.target.value })}
                          />
                        </Field>
                      </div>
                    </div>
                    <div>
                      <h3 className="mb-2 text-sm font-medium">Third-party (TP)</h3>
                      <div className="grid gap-3">
                        <Field label="Previous insurer">
                          <Input
                            value={tpPolicy.insurer || ""}
                            onChange={(e) => setTpPolicy({ ...tpPolicy, insurer: e.target.value })}
                          />
                        </Field>
                        <Field label="Expiry date">
                          <Input
                            type="date"
                            value={tpPolicy.expiryDate || ""}
                            onChange={(e) => setTpPolicy({ ...tpPolicy, expiryDate: e.target.value })}
                          />
                        </Field>
                        <Field label="Policy number">
                          <Input
                            value={tpPolicy.policyNumber || ""}
                            onChange={(e) => setTpPolicy({ ...tpPolicy, policyNumber: e.target.value })}
                          />
                        </Field>
                      </div>
                    </div>
                  </div>
                )}
                {policyType === "third-party" && (
                  <div className="mt-4 grid gap-3">
                    <Field label="Previous insurer">
                      <Input
                        value={tpPolicy.insurer || ""}
                        onChange={(e) => setTpPolicy({ ...tpPolicy, insurer: e.target.value })}
                      />
                    </Field>
                    <Field label="Expiry date">
                      <Input
                        type="date"
                        value={tpPolicy.expiryDate || ""}
                        onChange={(e) => setTpPolicy({ ...tpPolicy, expiryDate: e.target.value })}
                      />
                    </Field>
                    <Field label="Policy number">
                      <Input
                        value={tpPolicy.policyNumber || ""}
                        onChange={(e) => setTpPolicy({ ...tpPolicy, policyNumber: e.target.value })}
                      />
                    </Field>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>

      <div className="mt-8 rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 p-6 md:p-8 shadow-lg animate-slide-up">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="size-5 text-green-500" />
              <p className="font-semibold text-lg">Ready to Complete Payment</p>
            </div>
            <p className="text-sm text-muted-foreground">
              Review your details. You can edit customer and previous policy information before payment.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Lock className="size-3" />
              <span>Your payment is secured with 256-bit SSL encryption</span>
            </div>
          </div>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <Button variant="outline" className="w-full md:w-auto h-11" onClick={() => router.back()}>
              ← Back
            </Button>
            <Button 
              size="lg"
              className="w-full md:w-auto h-11 shadow-glow font-bold text-base px-8" 
              onClick={() => setShowRazorpay(true)}
            >
              Pay Now →
            </Button>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      {children}
    </label>
  )
}

function Row({
  k,
  v,
  prefix,
  bold,
  big,
  positiveIsDiscount,
}: {
  k: string
  v: number
  prefix?: string
  bold?: boolean
  big?: boolean
  positiveIsDiscount?: boolean
}) {
  const sign = !prefix ? "" : prefix
  const val =
    positiveIsDiscount && v > 0 ? `− ₹${v.toLocaleString()}` : `${sign ? sign + " " : ""}₹${v.toLocaleString()}`
  return (
    <div className={`flex items-center justify-between ${bold ? "font-medium" : ""} ${big ? "text-base" : "text-sm"}`}>
      <span className="text-muted-foreground">{k}</span>
      <span>{val}</span>
    </div>
  )
}
