"use client"

import { useMemo, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AddonsPanel, AddonsSidebar, ADDONS, getAddonTotal } from "@/components/addons-panel"
import { type Plan, PlanCard } from "@/components/plan-card"
import { CompareBar } from "@/components/compare-bar"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Slider } from "@/components/ui/slider"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Shield, Info } from "lucide-react"

const PLANS: Plan[] = [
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
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Personal accident cover",
      "Cashless network garages",
    ],
    exclusions: ["Drunk driving", "Unauthorised usage", "Regular wear and tear", "Consequential losses"],
  },
]

export default function PlansPage() {
  const [idvChoice, setIdvChoice] = useState<"min" | "default" | "max">("default")
  const [idvSlider, setIdvSlider] = useState<number>(100) // 95 to 105
  const [selected, setSelected] = useState<string[]>([])
  const [addons, setAddons] = useState<string[]>([])

  const plans = useMemo(() => {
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

    return PLANS.map((p) => {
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
  }, [idvChoice, idvSlider, addons])

  const recommendedId = useMemo(() => {
    return plans.slice().sort((a, b) => b.rating - a.rating || a.price - b.price)[0]?.id
  }, [plans])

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
    router.push("/payment")
  }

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
          <nav className="text-sm">
            <Link href="/vehicle" className="font-medium underline-offset-4 hover:underline hover:text-primary transition-colors">
              My Vehicles
            </Link>
          </nav>
        </div>
      </header>

      <section className="relative mx-auto max-w-screen-xl px-4 py-8 grid gap-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 animate-fade-in">
          <div>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/vehicle" className="hover:text-primary transition-colors">Vehicle</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/plans" className="font-semibold">Plans</BreadcrumbLink>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
            <h1 className="text-3xl md:text-4xl font-bold mt-3">
            Insurance <span className="gradient-text">Plans</span>
            </h1>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-primary/10 border border-primary/20">
            <Shield className="size-5 text-primary" />
            <span className="text-sm font-semibold">
              {plans.length} plans available
            </span>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-[320px_1fr]">
          <div className="hidden md:block">
            <AddonsSidebar selected={addons} onChange={setAddons} />
          </div>

          <div className="grid gap-6 animate-slide-up">
            {/* IDV Section - Compact */}
            <div className="rounded-2xl border-2 border-border/50 p-4 md:p-5 shadow-lg bg-gradient-to-br from-card to-card/95 backdrop-blur-sm">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold flex items-center gap-1.5">
                    IDV
                    <Info className="size-3.5 text-muted-foreground" />
                  </h3>
                  <span className="text-xs text-muted-foreground hidden md:inline">
                    Adjust vehicle's insured value
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-xl font-bold text-primary">
                      ₹{Math.round(plans[0]?.idv || 525000).toLocaleString()}
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-[auto_1fr] gap-4 items-center">
                {/* Quick Presets - Compact */}
                <RadioGroup
                  value={idvChoice}
                  onValueChange={(v) => {
                    setIdvChoice(v as any)
                    if (v === "min") setIdvSlider(95)
                    else if (v === "max") setIdvSlider(105)
                    else setIdvSlider(100)
                  }}
                  className="flex gap-2"
                >
                  <div className="relative">
                    <RadioGroupItem value="min" id="idv-min" className="peer sr-only" />
                    <Label
                      htmlFor="idv-min"
                      className="flex items-center justify-center rounded-lg border-2 border-muted bg-muted/30 px-3 py-2 hover:bg-muted/50 hover:border-primary/50 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all text-xs font-semibold whitespace-nowrap"
                    >
                      Min (95%)
                    </Label>
                  </div>
                  <div className="relative">
                    <RadioGroupItem value="default" id="idv-def" className="peer sr-only" />
                    <Label
                      htmlFor="idv-def"
                      className="flex items-center justify-center rounded-lg border-2 border-muted bg-muted/30 px-3 py-2 hover:bg-muted/50 hover:border-primary/50 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all text-xs font-semibold whitespace-nowrap"
                    >
                      Default (100%)
                    </Label>
                  </div>
                  <div className="relative">
                    <RadioGroupItem value="max" id="idv-max" className="peer sr-only" />
                    <Label
                      htmlFor="idv-max"
                      className="flex items-center justify-center rounded-lg border-2 border-muted bg-muted/30 px-3 py-2 hover:bg-muted/50 hover:border-primary/50 peer-data-[state=checked]:border-primary peer-data-[state=checked]:bg-primary/10 cursor-pointer transition-all text-xs font-semibold whitespace-nowrap"
                    >
                      Max (105%)
                    </Label>
                  </div>
                </RadioGroup>

                {/* Fine-tune Slider - Inline */}
                <div className="flex items-center gap-3">
                  <Label className="text-xs font-medium text-muted-foreground whitespace-nowrap">Fine-tune:</Label>
                  <Slider
                    value={[idvSlider]}
                    onValueChange={(v) => {
                      setIdvSlider(v[0])
                      setIdvChoice("custom" as any)
                    }}
                    min={95}
                    max={105}
                    step={1}
                    className="flex-1"
                  />
                  <span className="text-xs font-semibold text-primary min-w-[42px] text-right">{idvSlider}%</span>
                </div>
              </div>
            </div>

          

            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3">
              {plans.map((p, idx) => (
                <div key={p.id} className="h-full animate-slide-up" style={{ animationDelay: `${idx * 100}ms` }}>
                  <PlanCard
                    plan={p}
                    checked={selected.includes(p.id)}
                    onToggle={toggle}
                    onView={() => {}}
                    onBuy={handleBuy}
                    highlight={p.id === recommendedId}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section className="relative mx-auto max-w-screen-xl px-4 py-12 mb-8">
        <div className="rounded-2xl border-2 border-border/50 p-8 md:p-12 bg-gradient-to-br from-primary/5 via-accent/5 to-transparent backdrop-blur-sm">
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
