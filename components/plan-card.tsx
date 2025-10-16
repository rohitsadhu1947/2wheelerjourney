"use client"

import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog"

export type Plan = {
  id: string
  insurer: string
  rating: number
  price: number
  originalPrice?: number
  discountPct?: number
  idv: number
  garages: number
  settlementRatio: number
  addOnsIncluded: number
  inclusions: string[] // added
  exclusions: string[] // added
  breakdown?: {
    base: number
    addons: number
    ncbPct: number
    ncb: number
    discount: number
    subtotal: number
    gstPct: number
    gst: number
    total: number
  }
}

export function PlanCard({
  plan,
  checked,
  onToggle,
  onView,
  onBuy,
  highlight = false,
}: {
  plan: Plan
  checked: boolean
  onToggle: (id: string) => void
  onView: (id: string) => void
  onBuy: (id: string) => void
  highlight?: boolean
}) {
  const perMonth = Math.max(1, Math.round(plan.price / 12))
  return (
    <Card className={`relative overflow-hidden h-full flex flex-col group hover-lift transition-all duration-300 ${
      highlight ? "ring-2 ring-primary shadow-glow border-primary/50" : ""
    }`}>
      {highlight && (
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-primary via-accent to-primary" />
      )}
      <div className="absolute right-4 top-4 flex items-center gap-2 z-10">
        {highlight && (
          <Badge className="bg-gradient-to-r from-primary to-accent text-white shadow-lg font-semibold">
            ⭐ Recommended
          </Badge>
        )}
        <Checkbox 
          checked={checked} 
          aria-label="Select for comparison" 
          onCheckedChange={() => onToggle(plan.id)}
          className="transition-transform hover:scale-110"
        />
      </div>
      <CardHeader className="flex flex-row items-center gap-4 pb-4">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-accent/20 rounded-xl blur-sm" />
          <img src="/insurer-logo.jpg" alt={`${plan.insurer} logo`} className="relative size-12 rounded-xl border-2 border-border/50 shadow-md" />
        </div>
        <div className="flex-1">
          <div className="font-bold text-lg text-pretty">{plan.insurer}</div>
          <div className="flex items-center gap-1 text-sm">
            <span className="text-yellow-500">{"★".repeat(Math.round(plan.rating))}</span>
            <span className="text-gray-400">{"☆".repeat(5 - Math.round(plan.rating))}</span>
            <span className="text-xs text-muted-foreground ml-1">({plan.rating})</span>
            <span className="sr-only">{plan.rating} stars</span>
          </div>
        </div>
        {!!plan.discountPct && (
          <Badge className="bg-green-500 text-white shadow-md font-bold text-sm px-3 py-1">
            {plan.discountPct}% OFF
          </Badge>
        )}
      </CardHeader>
      <CardContent className="flex-1 grid gap-4 md:grid-cols-[1fr_auto] md:items-center">
        <ul className="text-sm grid gap-2.5">
          <li className="flex items-center gap-2">
            <span className="text-muted-foreground font-medium">IDV:</span>
            <span className="font-semibold">₹{plan.idv.toLocaleString()}</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-muted-foreground font-medium">Cashless Garages:</span>
            <span className="font-semibold">{plan.garages.toLocaleString()}</span>
          </li>
          <li className="flex items-center gap-2">
            <span className="text-muted-foreground font-medium">Claim Settlement:</span>
            <span className={`font-semibold ${plan.settlementRatio >= 97 ? "text-green-500" : "text-foreground"}`}>
              {plan.settlementRatio}%
            </span>
          </li>
          <li>
            <Badge variant="secondary" className="font-medium">
              {plan.addOnsIncluded} Add-ons included
            </Badge>
          </li>
        </ul>
        <div className="md:text-right mt-2 md:mt-0 space-y-1">
          <div className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            ₹{plan.price.toLocaleString()}
          </div>
          {plan.originalPrice && (
            <div className="text-sm text-muted-foreground line-through">₹{plan.originalPrice.toLocaleString()}</div>
          )}
          <div className="text-sm text-muted-foreground font-medium">≈ ₹{perMonth.toLocaleString()}/month</div>
        </div>
      </CardContent>
      {/* action bar pinned at bottom with extra padding and subtle divider */}
      <div className="mt-2 border-t border-border/50 p-5 flex items-center gap-3 md:justify-end bg-gradient-to-b from-transparent to-muted/20">
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="ghost" onClick={() => onView(plan.id)} className="hover:bg-primary/10">
              View Details
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-lg w-[calc(100%-2rem)]">
            <DialogHeader>
              <DialogTitle>{plan.insurer} — Plan details</DialogTitle>
              <DialogDescription>Key coverages, benefits, and terms at a glance.</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">Premium</span>
                <span className="font-medium">₹{plan.price.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">IDV</span>
                <span className="font-medium">₹{plan.idv.toLocaleString()}</span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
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
              </div>

              {plan.breakdown && (
                <div className="grid gap-2 rounded-lg border p-3 bg-muted/40">
                  <div className="text-sm font-medium">Price breakdown</div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Base premium</span>
                    <span>₹{plan.breakdown.base.toLocaleString()}</span>
                  </div>
                  {plan.breakdown.addons > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Add-ons</span>
                      <span>+ ₹{plan.breakdown.addons.toLocaleString()}</span>
                    </div>
                  )}
                  {plan.breakdown.ncb > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">NCB ({plan.breakdown.ncbPct}%)</span>
                      <span className="text-[var(--color-success)]">− ₹{plan.breakdown.ncb.toLocaleString()}</span>
                    </div>
                  )}
                  {plan.breakdown.discount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Discount</span>
                      <span className="text-[var(--color-success)]">− ₹{plan.breakdown.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>₹{plan.breakdown.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">GST ({plan.breakdown.gstPct}%)</span>
                    <span>+ ₹{plan.breakdown.gst.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between font-medium pt-1 border-t">
                    <span>Total</span>
                    <span>₹{plan.breakdown.total.toLocaleString()}</span>
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
        <Button onClick={() => onBuy(plan.id)} className="shadow-md font-bold">
          Buy Now →
        </Button>
      </div>
    </Card>
  )
}
