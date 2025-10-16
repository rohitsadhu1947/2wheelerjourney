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
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Shield } from "lucide-react"

const PLANS: Plan[] = [
  {
    id: "p1",
    insurer: "SecureInsure",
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
    insurer: "SafeCover",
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
    insurer: "ShieldPro",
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
    insurer: "TrustGuard",
    rating: 4.2,
    price: 6599,
    idv: 480000,
    garages: 2500,
    settlementRatio: 94,
    addOnsIncluded: 1,
    inclusions: ["Third-party liability", "Own damage due to accident", "Cashless network garages"],
    exclusions: ["Drunk driving", "Unauthorised usage", "Consequential losses", "Wear and tear"],
  },
]

export default function PlansPage() {
  const [idvChoice, setIdvChoice] = useState<"min" | "default" | "max">("default")
  const [selected, setSelected] = useState<string[]>([])
  const [addons, setAddons] = useState<string[]>([])

  const plans = useMemo(() => {
    const factor = idvChoice === "min" ? 0.95 : idvChoice === "max" ? 1.05 : 1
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
  }, [idvChoice, addons])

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
              Compare <span className="gradient-text">Insurance Plans</span>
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
            <div className="grid gap-6 rounded-2xl border-2 border-border/50 p-6 shadow-lg bg-gradient-to-br from-card to-card/95 backdrop-blur-sm">
              <div className="flex items-center justify-between gap-3">
                <div className="text-base font-bold">Vehicle IDV</div>
                <div className="text-sm text-muted-foreground bg-muted/50 px-3 py-1.5 rounded-lg">
                  <span className="font-semibold">{addons.length}</span> Add-ons • 
                  <span className="font-semibold text-primary"> +₹{getAddonTotal(addons)}</span>
                </div>
              </div>
              <RadioGroup
                value={idvChoice}
                onValueChange={(v) => setIdvChoice(v as any)}
                className="flex flex-wrap items-center gap-3"
              >
                <div className="flex items-center space-x-2 bg-muted/30 px-4 py-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                  <RadioGroupItem value="min" id="idv-min" />
                  <Label htmlFor="idv-min" className="font-medium cursor-pointer">Minimum</Label>
                </div>
                <div className="flex items-center space-x-2 bg-muted/30 px-4 py-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                  <RadioGroupItem value="default" id="idv-def" />
                  <Label htmlFor="idv-def" className="font-medium cursor-pointer">Default</Label>
                </div>
                <div className="flex items-center space-x-2 bg-muted/30 px-4 py-2 rounded-lg hover:bg-muted/50 transition-colors cursor-pointer">
                  <RadioGroupItem value="max" id="idv-max" />
                  <Label htmlFor="idv-max" className="font-medium cursor-pointer">Maximum</Label>
                </div>
              </RadioGroup>

              <div className="md:hidden">
                <AddonsPanel selected={addons} onChange={setAddons} />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {["zero-dep", "engine", "pa-cover"].map((k) => (
                  <Button
                    key={k}
                    size="sm"
                    variant={addons.includes(k) ? "default" : "secondary"}
                    onClick={() => setAddons((prev) => (prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k]))}
                    className="font-semibold"
                  >
                    {ADDONS[k]?.name || k}
                  </Button>
                ))}
                {addons.length > 0 && (
                  <Button size="sm" variant="ghost" onClick={() => setAddons([])} className="font-semibold">
                    Clear all
                  </Button>
                )}
              </div>
            </div>

            <div className="grid gap-6 grid-cols-1">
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
