"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AddonsPanel, AddonsSidebar, ADDONS, getAddonTotal } from "@/components/addons-panel"
import { type Plan, type PlanType, PlanCard } from "@/components/plan-card"
import { CompareBar } from "@/components/compare-bar"
import { BackgroundIllustration } from "@/components/background-illustration"
import { VehicleInfoBar } from "@/components/vehicle-info-bar"
import { IDVAdjustmentDialog } from "@/components/idv-adjustment-dialog"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, Info, ShieldCheck, Users, Car, Sparkles } from "lucide-react"

const PLANS: Plan[] = [
  // Comprehensive Plans (6 plans)
  {
    id: "p1",
    insurer: "ICICI Lombard",
    rating: 4.6,
    price: 7249,
    originalPrice: 8999,
    discountPct: 19,
    idv: 525000,
    garages: 3200,
    settlementRatio: 97,
    addOnsIncluded: 3,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Personal accident cover (owner-driver)",
      "Cashless network garages",
      "Towing assistance",
    ],
    exclusions: [
      "Drunk driving",
      "Unauthorised usage",
      "Regular wear and tear",
      "Mechanical breakdown",
      "War and nuclear risks",
    ],
  },
  {
    id: "p2",
    insurer: "Digit Insurance",
    rating: 4.3,
    price: 6899,
    idv: 500000,
    garages: 2800,
    settlementRatio: 95,
    addOnsIncluded: 2,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Cashless network garages",
      "24x7 roadside assistance",
    ],
    exclusions: ["Drunk driving", "Unauthorised usage", "Regular wear and tear", "Consequential losses"],
  },
  {
    id: "p3",
    insurer: "HDFC ERGO",
    rating: 4.8,
    price: 7999,
    originalPrice: 8999,
    discountPct: 11,
    idv: 540000,
    garages: 3500,
    settlementRatio: 98,
    addOnsIncluded: 5,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Personal accident cover (owner-driver)",
      "Zero depreciation (limited)",
      "Engine protect (add-on)",
    ],
    exclusions: ["Wear and tear", "Electrical/mechanical failure", "Racing/illegal usage", "War and nuclear risks"],
  },
  {
    id: "p4",
    insurer: "Bajaj Allianz",
    rating: 4.2,
    price: 6599,
    idv: 480000,
    garages: 2500,
    settlementRatio: 94,
    addOnsIncluded: 1,
    planType: "comprehensive",
    inclusions: ["Third-party liability", "Own damage due to accident", "Cashless network garages"],
    exclusions: ["Drunk driving", "Unauthorised usage", "Consequential losses", "Wear and tear"],
  },
  {
    id: "p5",
    insurer: "Kotak General Insurance",
    rating: 4.4,
    price: 7150,
    originalPrice: 7999,
    discountPct: 10,
    idv: 515000,
    garages: 3100,
    settlementRatio: 96,
    addOnsIncluded: 3,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Personal accident cover",
      "Cashless network garages",
    ],
    exclusions: ["Drunk driving", "Unauthorised usage", "Regular wear and tear", "Consequential losses"],
  },
  {
    id: "p6",
    insurer: "Tata AIG",
    rating: 4.5,
    price: 7450,
    originalPrice: 8200,
    discountPct: 9,
    idv: 530000,
    garages: 3300,
    settlementRatio: 96,
    addOnsIncluded: 4,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Personal accident cover",
      "Cashless network garages",
      "Roadside assistance",
    ],
    exclusions: ["Drunk driving", "Unauthorised usage", "Regular wear and tear", "Consequential losses"],
  },
  // Third-Party Plans (3 plans)
  {
    id: "tp1",
    insurer: "ICICI Lombard",
    rating: 4.5,
    price: 3599,
    idv: 0,
    garages: 3200,
    settlementRatio: 97,
    addOnsIncluded: 0,
    planType: "third-party",
    inclusions: [
      "Third-party property damage",
      "Third-party bodily injury",
      "Death liability coverage",
      "Personal accident cover (owner-driver)",
    ],
    exclusions: ["Own damage", "Theft", "Natural calamities", "Fire damage"],
  },
  {
    id: "tp2",
    insurer: "Bajaj Allianz",
    rating: 4.3,
    price: 3299,
    idv: 0,
    garages: 2500,
    settlementRatio: 94,
    addOnsIncluded: 0,
    planType: "third-party",
    inclusions: [
      "Third-party property damage",
      "Third-party bodily injury",
      "Death liability coverage",
    ],
    exclusions: ["Own damage", "Theft", "Natural calamities", "Fire damage", "Personal belongings"],
  },
  {
    id: "tp3",
    insurer: "Digit Insurance",
    rating: 4.4,
    price: 3450,
    idv: 0,
    garages: 2800,
    settlementRatio: 95,
    addOnsIncluded: 0,
    planType: "third-party",
    inclusions: [
      "Third-party property damage",
      "Third-party bodily injury",
      "Death liability coverage",
      "Personal accident cover (owner-driver)",
    ],
    exclusions: ["Own damage", "Theft", "Natural calamities", "Fire damage"],
  },
  // Own Damage Plans (2 plans)
  {
    id: "od1",
    insurer: "HDFC ERGO",
    rating: 4.7,
    price: 3899,
    originalPrice: 4299,
    discountPct: 9,
    idv: 540000,
    garages: 3500,
    settlementRatio: 98,
    addOnsIncluded: 2,
    planType: "own-damage",
    inclusions: [
      "Own damage due to accident",
      "Fire and explosion damage",
      "Theft coverage",
      "Natural calamities",
      "Cashless network garages",
    ],
    exclusions: ["Third-party liability", "Drunk driving", "Regular wear and tear", "Consequential losses"],
  },
  {
    id: "od2",
    insurer: "Kotak General Insurance",
    rating: 4.4,
    price: 3650,
    idv: 515000,
    garages: 3100,
    settlementRatio: 96,
    addOnsIncluded: 1,
    planType: "own-damage",
    inclusions: [
      "Own damage due to accident",
      "Fire and explosion damage",
      "Theft coverage",
      "Cashless network garages",
    ],
    exclusions: ["Third-party liability", "Drunk driving", "Regular wear and tear", "Mechanical breakdown"],
  },
]

export default function PlansPage() {
  const [idvChoice, setIdvChoice] = useState<"min" | "default" | "max">("default")
  const [idvSlider, setIdvSlider] = useState<number>(100) // 95 to 105
  const [selected, setSelected] = useState<string[]>([])
  const [addons, setAddons] = useState<string[]>([])
  const [planTypeFilter, setPlanTypeFilter] = useState<PlanType | "all">("all")

  const plans = useMemo(() => {
    // Filter by plan type first
    const filteredPlans = planTypeFilter === "all" 
      ? PLANS 
      : PLANS.filter((p) => p.planType === planTypeFilter)
    
    // Use slider value if not using preset, otherwise use preset
    let factor = 1
    if (idvChoice === "min") {
      factor = 0.95
    } else if (idvChoice === "max") {
      factor = 1.05
    } else if (idvChoice === "default") {
      factor = 1
    } else {
      // Custom slider value
      factor = idvSlider / 100
    }
    
    const addonTotal = getAddonTotal(addons)
    const NCB_PCT = 20
    const GST_PCT = 18

    return filteredPlans.map((p) => {
      const base = Math.round(p.price * factor)
      const addonsPrice = addonTotal
      const ncb = Math.round((base + addonsPrice) * (NCB_PCT / 100))
      const discount = p.discountPct ? Math.round(base * (p.discountPct / 100)) : 0
      const subtotal = Math.max(0, base + addonsPrice - ncb - discount)
      const gst = Math.round(subtotal * (GST_PCT / 100))
      const total = subtotal + gst

      return {
        ...p,
        idv: Math.round(p.idv * factor),
        price: total,
        breakdown: {
          base,
          addons: addonsPrice,
          ncbPct: NCB_PCT,
          ncb,
          discount,
          subtotal,
          gstPct: GST_PCT,
          gst,
          total,
        },
      }
    })
  }, [idvChoice, idvSlider, addons, planTypeFilter])

  const toggle = (id: string) => {
    setSelected((s) => {
      if (s.includes(id)) return s.filter((x) => x !== id)
      if (s.length >= 3) return s // max 3
      return [...s, id]
    })
  }

  const router = useRouter()
  const handleBuy = (id: string) => {
    const p = plans.find((x) => x.id === id)
    if (!p) return
    try {
      const vehicle =
        typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("vehicle.selected") || "null") : null
      const payload = { plan: p, addons, vehicle, ts: Date.now() }
      if (typeof window !== "undefined") {
        window.localStorage.setItem("selectedCheckout", JSON.stringify(payload))
      }
    } catch (_) {
      // ignore storage errors
    }
    router.push("/proposal")
  }

  return (
    <main className="min-h-[100svh] relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-30 pointer-events-none" />
      
      {/* Background Illustrations */}
      <BackgroundIllustration variant="plans" />
      
      <header className="relative border-b backdrop-blur-md bg-background/80 sticky top-0 z-50 shadow-sm">
        <div className="mx-auto max-w-screen-xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-105">
              <Shield className="size-5 text-white" aria-hidden />
            </div>
            <span className="font-bold text-lg">SureDrive</span>
          </Link>
          <nav className="text-sm">
            <Link href="/vehicle" className="font-medium underline-offset-4 hover:underline hover:text-primary transition-colors">
              My Vehicles
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative mx-auto max-w-screen-xl px-2 sm:px-4 py-8 grid gap-6">
        {/* Vehicle Info Bar */}
        <VehicleInfoBar />

        <div className="flex flex-col gap-4 animate-fade-in">
          {/* Header with Plan Type Filter */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Left: Title */}
            <div className="flex-shrink-0">
              <h1 className="text-3xl md:text-4xl font-bold">
                Insurance <span className="gradient-text">Plans</span>
              </h1>
              <p className="text-xs text-muted-foreground mt-2">Choose your coverage type</p>
            </div>

            {/* Right: Plan Count and Type Selector */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
                <Sparkles className="size-3 text-primary flex-shrink-0" />
                <span className="text-[10px] font-bold text-primary">
                  {plans.length} {plans.length === 1 ? 'plan' : 'plans'}
                </span>
              </div>

              {/* Plan Type Selector */}
              <div className="flex items-center gap-1.5">
                {/* All Plans */}
                <button
                  onClick={() => setPlanTypeFilter("all")}
                  className={`group relative overflow-hidden rounded-md px-2.5 py-1.5 border transition-all duration-200 ${
                    planTypeFilter === "all"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/5"
                  }`}
                >
                  <div className={`text-[11px] font-medium transition-colors duration-200 ${
                    planTypeFilter === "all" ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    All
                  </div>
                </button>

                {/* Comprehensive */}
                <button
                  onClick={() => setPlanTypeFilter("comprehensive")}
                  className={`group relative overflow-hidden rounded-md px-2.5 py-1.5 border transition-all duration-200 ${
                    planTypeFilter === "comprehensive"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/5"
                  }`}
                >
                  <div className={`text-[11px] font-medium transition-colors duration-200 ${
                    planTypeFilter === "comprehensive" ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    Comprehensive
                  </div>
                </button>

                {/* Own Damage */}
                <button
                  onClick={() => setPlanTypeFilter("own-damage")}
                  className={`group relative overflow-hidden rounded-md px-2.5 py-1.5 border transition-all duration-200 ${
                    planTypeFilter === "own-damage"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/5"
                  }`}
                >
                  <div className={`text-[11px] font-medium transition-colors duration-200 ${
                    planTypeFilter === "own-damage" ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    Own Damage
                  </div>
                </button>

                {/* Third Party */}
                <button
                  onClick={() => setPlanTypeFilter("third-party")}
                  className={`group relative overflow-hidden rounded-md px-2.5 py-1.5 border transition-all duration-200 ${
                    planTypeFilter === "third-party"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/5"
                  }`}
                >
                  <div className={`text-[11px] font-medium transition-colors duration-200 ${
                    planTypeFilter === "third-party" ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    Third Party
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-[320px_1fr]">
          <div className="hidden md:block">
            <AddonsSidebar 
              selected={addons} 
              onChange={setAddons}
              idvComponent={
                planTypeFilter !== "third-party" ? (
                  <IDVAdjustmentDialog
                    currentIDV={plans[0]?.idv || 525000}
                    idvChoice={idvChoice}
                    idvSlider={idvSlider}
                    onIDVChange={(choice, slider) => {
                      setIdvChoice(choice)
                      setIdvSlider(slider)
                    }}
                  />
                ) : undefined
              }
            />
          </div>

          <div className="space-y-6 animate-slide-up">
            {/* Mobile Addons Panel */}
            <div className="md:hidden">
              <div className="grid grid-cols-2 gap-3">
              <AddonsPanel selected={addons} onChange={setAddons} />
            
                {/* Mobile IDV Adjustment */}
            {planTypeFilter !== "third-party" && (
                  <div className="rounded-xl border border-border bg-elevated shadow-sm p-3">
                    <div className="text-sm font-bold mb-2">Vehicle Value</div>
                    <IDVAdjustmentDialog
                      currentIDV={plans[0]?.idv || 525000}
                      idvChoice={idvChoice}
                      idvSlider={idvSlider}
                      onIDVChange={(choice, slider) => {
                        setIdvChoice(choice)
                        setIdvSlider(slider)
                      }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Plans Grid with Type Separators */}
            {planTypeFilter === "all" ? (
              // Grouped view with separators when showing all plans
              <div key={planTypeFilter} className="space-y-6">
                {/* Comprehensive Plans */}
                {plans.filter(p => p.planType === "comprehensive").length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 animate-fade-in">
                      <div className="flex-1 h-px bg-border" />
                      <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-500/5 border border-blue-500/20">
                        <Shield className="size-3 text-blue-600" />
                        <span className="text-xs font-semibold text-blue-600">
                          Comprehensive Plans
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground">
                          ({plans.filter(p => p.planType === "comprehensive").length})
                        </span>
                      </div>
                      <div className="flex-1 h-px bg-border" />
                    </div>
                    <div className="grid gap-2 md:gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {plans.filter(p => p.planType === "comprehensive").map((p, idx) => (
                        <div key={p.id} className="animate-slide-right" style={{ animationDelay: `${idx * 50}ms` }}>
                          <PlanCard
                            plan={p}
                            checked={selected.includes(p.id)}
                            onToggle={toggle}
                            onView={() => {}}
                            onBuy={handleBuy}
                            appliedAddons={addons}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Third-Party Plans */}
                {plans.filter(p => p.planType === "third-party").length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 animate-fade-in">
                      <div className="flex-1 h-px bg-border" />
                      <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-green-500/5 border border-green-500/20">
                        <Shield className="size-3 text-green-600" />
                        <span className="text-xs font-semibold text-green-600">
                          Third-Party Plans
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground">
                          ({plans.filter(p => p.planType === "third-party").length})
                        </span>
                      </div>
                      <div className="flex-1 h-px bg-border" />
                    </div>
                    <div className="grid gap-2 md:gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {plans.filter(p => p.planType === "third-party").map((p, idx) => (
                        <div key={p.id} className="animate-slide-right" style={{ animationDelay: `${idx * 50}ms` }}>
                          <PlanCard
                            plan={p}
                            checked={selected.includes(p.id)}
                            onToggle={toggle}
                            onView={() => {}}
                            onBuy={handleBuy}
                            appliedAddons={addons}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Own Damage Plans */}
                {plans.filter(p => p.planType === "own-damage").length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 animate-fade-in">
                      <div className="flex-1 h-px bg-border" />
                      <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-purple-500/5 border border-purple-500/20">
                        <Shield className="size-3 text-purple-600" />
                        <span className="text-xs font-semibold text-purple-600">
                          Own Damage Plans
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground">
                          ({plans.filter(p => p.planType === "own-damage").length})
                        </span>
                      </div>
                      <div className="flex-1 h-px bg-border" />
                    </div>
                    <div className="grid gap-2 md:gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                      {plans.filter(p => p.planType === "own-damage").map((p, idx) => (
                        <div key={p.id} className="animate-slide-right" style={{ animationDelay: `${idx * 50}ms` }}>
                  <PlanCard
                    plan={p}
                    checked={selected.includes(p.id)}
                    onToggle={toggle}
                    onView={() => {}}
                    onBuy={handleBuy}
                    appliedAddons={addons}
                  />
                </div>
              ))}
            </div>
                  </div>
                )}
              </div>
            ) : (
              // Simple grid view for filtered plans
              <div 
                key={planTypeFilter} 
                className="grid gap-2 md:gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              >
                {plans.map((p, idx) => (
                  <div key={p.id} className="animate-slide-right" style={{ animationDelay: `${idx * 50}ms` }}>
                    <PlanCard
                      plan={p}
                      checked={selected.includes(p.id)}
                      onToggle={toggle}
                      onView={() => {}}
                      onBuy={handleBuy}
                      appliedAddons={addons}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="relative mx-auto max-w-screen-xl px-2 sm:px-4 py-12 mb-8 bg-section">
        <div className="rounded-2xl border border-border/60 p-8 md:p-12 bg-gradient-to-br from-primary/5 via-accent/5 to-card/50 backdrop-blur-sm shadow-sm">
          <div className="text-center space-y-4 mb-8">
            <h2 className="text-2xl md:text-3xl font-bold">Why Trust SureDrive?</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              We work with India's most trusted insurance providers to bring you the best coverage
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary">98%</div>
              <p className="text-sm text-muted-foreground">Customer Satisfaction</p>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary">24/7</div>
              <p className="text-sm text-muted-foreground">Claim Support</p>
            </div>
            <div className="space-y-2">
              <div className="text-3xl font-bold text-primary">3000+</div>
              <p className="text-sm text-muted-foreground">Network Garages</p>
            </div>
          </div>
        </div>
      </section>

      <CompareBar
        plans={plans}
        selectedIds={selected}
        onClear={() => setSelected([])}
        onRemove={(id) => setSelected((s) => s.filter((x) => x !== id))}
      />
    </main>
  )
}
