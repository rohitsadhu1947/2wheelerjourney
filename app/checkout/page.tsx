"use client"

import { useEffect, useState } from "react"
import type { Plan } from "@/components/plan-card"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { BackgroundIllustration } from "@/components/background-illustration"
import Link from "next/link"

type StoredPlan = Plan

export default function CheckoutPage() {
  const [plan, setPlan] = useState<StoredPlan | null>(null)
  const [addons, setAddons] = useState<string[] | null>(null)

  useEffect(() => {
    try {
      const rawPlan = typeof window !== "undefined" ? window.localStorage.getItem("checkout.plan") : null
      const rawAddons = typeof window !== "undefined" ? window.localStorage.getItem("checkout.addons") : null
      if (rawPlan) setPlan(JSON.parse(rawPlan))
      if (rawAddons) setAddons(JSON.parse(rawAddons))
    } catch (e) {
      // ignore parsing errors
    }
  }, [])

  if (!plan) {
    return (
      <main className="mx-auto max-w-screen-md px-4 py-12">
        <Card>
          <CardHeader>
            <CardTitle>No plan selected</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            <p className="text-sm text-muted-foreground">
              Choose a plan to see its complete information and proceed with purchase.
            </p>
            <div>
              <Link href="/plans">
                <Button>Back to Plans</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    )
  }

  return (
    <main className="min-h-[100svh] relative overflow-hidden">
      {/* Background Illustrations */}
      <BackgroundIllustration variant="checkout" />
      
      <header className="relative border-b backdrop-blur-md bg-background/80">
        <div className="mx-auto max-w-screen-xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="font-semibold">
            SureDrive
          </Link>
          <nav className="text-sm">
            <Link href="/plans" className="underline-offset-4 hover:underline">
              Plans
            </Link>
          </nav>
        </div>
      </header>

      <section className="mx-auto max-w-screen-xl px-4 py-6 grid gap-6">
        <div className="grid gap-3 md:grid-cols-[1fr_340px]">
          <div className="grid gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center gap-3">
                <img src="/insurer-logo.jpg" alt={`${plan.insurer} logo`} className="size-10 rounded" />
                <div className="flex-1">
                  <CardTitle className="text-pretty">{plan.insurer}</CardTitle>
                  <div className="text-xs text-muted-foreground">
                    {"★".repeat(Math.round(plan.rating))} <span className="sr-only">{plan.rating} stars</span>
                  </div>
                </div>
                <Badge variant="secondary">IDV ₹{plan.idv.toLocaleString()}</Badge>
              </CardHeader>
              <CardContent className="grid gap-4">
                <div className="grid gap-2 sm:grid-cols-3">
                  <InfoItem label="Premium" value={`₹${plan.price.toLocaleString()}`} />
                  <InfoItem label="Cashless Garages" value={String(plan.garages)} />
                  <InfoItem
                    label="Claim Settlement"
                    value={`${plan.settlementRatio}%`}
                    highlight={plan.settlementRatio >= 97}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Price breakdown</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2">
                {plan.breakdown ? (
                  <div className="grid gap-2 rounded-lg border p-3 bg-muted/40">
                    <Row label="Base premium" value={plan.breakdown.base} />
                    {plan.breakdown.addons > 0 && <Row label="Add-ons" value={plan.breakdown.addons} prefix="+" />}
                    {plan.breakdown.ncb > 0 && (
                      <Row label={`NCB (${plan.breakdown.ncbPct}%)`} value={-plan.breakdown.ncb} />
                    )}
                    {plan.breakdown.discount > 0 && <Row label="Discount" value={-plan.breakdown.discount} />}
                    <Row label="Subtotal" value={plan.breakdown.subtotal} />
                    <Row label={`GST (${plan.breakdown.gstPct}%)`} value={plan.breakdown.gst} prefix="+" />
                    <Row label="Total" value={plan.breakdown.total} bold />
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">Breakdown not available.</p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Coverage</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="text-sm font-medium mb-1">Inclusions</div>
                  <ul className="list-disc pl-5 space-y-1">
                    {(plan.inclusions?.length
                      ? plan.inclusions
                      : ["Own damage", "Third-party liability", "Personal accident cover"]
                    ).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-sm font-medium mb-1">Exclusions</div>
                  <ul className="list-disc pl-5 space-y-1">
                    {(plan.exclusions?.length
                      ? plan.exclusions
                      : ["Drunk driving", "Unauthorized use", "Wear and tear"]
                    ).map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          <aside className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Summary</CardTitle>
              </CardHeader>
              <CardContent className="grid gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Total premium</span>
                  <span className="text-lg font-semibold">
                    ₹{(plan.breakdown?.total ?? plan.price).toLocaleString()}
                  </span>
                </div>
                <div className="text-sm text-muted-foreground">
                  Add-ons selected: <span className="font-medium">{addons?.length ?? 0}</span>
                </div>
                <Link href="/plans">
                  <Button variant="secondary" className="w-full">
                    Back to Plans
                  </Button>
                </Link>
                <Button className="w-full">Proceed to Payment</Button>
              </CardContent>
            </Card>
          </aside>
        </div>
      </section>
    </main>
  )
}

function Row({
  label,
  value,
  bold = false,
  prefix = "",
}: { label: string; value: number; bold?: boolean; prefix?: string }) {
  return (
    <div className={`flex items-center justify-between ${bold ? "font-medium pt-1 border-t" : ""}`}>
      <span className="text-muted-foreground">{label}</span>
      <span className={value < 0 ? "text-[var(--color-success)]" : ""}>
        {prefix} ₹{Math.abs(value).toLocaleString()}
      </span>
    </div>
  )
}

function InfoItem({ label, value, highlight = false }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={`text-sm font-medium ${highlight ? "text-[var(--color-success)]" : ""}`}>{value}</div>
    </div>
  )
}
