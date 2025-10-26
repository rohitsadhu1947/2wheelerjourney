"use client"

import * as React from "react"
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
import { ADDONS } from "@/components/addons-panel"

import { Shield, Check, X, Info, ChevronDown } from "lucide-react"

export type PlanType = "comprehensive" | "third-party" | "own-damage"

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
  planType: PlanType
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

// Insurer logo mapping - Using CloudFront CDN URLs
const INSURER_LOGOS: Record<string, string> = {
  "ICICI Lombard": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/15_ICIC_LOMBARD.png",
  "Digit Insurance": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/12_godigit.jpg",
  "HDFC ERGO": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/14_HDFC_ERGO.png",
  "Bajaj Allianz": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/16_Bajaj_Allianz.png",
  "Kotak General Insurance": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/30_kotakLife.png",
  "Tata AIG": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/22_TATA_AIG.png",
}

export function PlanCard({
  plan,
  checked,
  onToggle,
  onView,
  onBuy,
  appliedAddons = [],
}: {
  plan: Plan
  checked: boolean
  onToggle: (id: string) => void
  onView: (id: string) => void
  onBuy: (id: string) => void
  appliedAddons?: string[]
}) {
  const perMonth = Math.max(1, Math.round(plan.price / 12))
  const logoUrl = INSURER_LOGOS[plan.insurer] || "/insurer-logo.jpg"
  
  return (
    <>
      {/* Mobile Compact View */}
      <Card className="md:hidden relative overflow-hidden flex flex-row items-center group hover:shadow-lg transition-all duration-200 shadow-md border-border/80 bg-card hover:border-primary/30 p-2 gap-2">
        {/* Checkbox */}
        <div className="flex-shrink-0">
          <Checkbox 
            checked={checked} 
            aria-label="Select for comparison" 
            onCheckedChange={() => onToggle(plan.id)}
            className="h-4 w-4 bg-background border-2 shadow-sm"
          />
        </div>

        {/* Logo */}
        <div className="flex-shrink-0">
          <img 
            src={logoUrl} 
            alt={`${plan.insurer} logo`} 
            className="size-10 rounded-lg object-contain bg-white border border-border/50 p-1.5"
            onError={(e) => {
              e.currentTarget.src = "/insurer-logo.jpg"
            }}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <div className="flex-1 min-w-0">
              <h3 className="font-bold text-sm leading-tight truncate">{plan.insurer}</h3>
              <div className="text-[10px] text-muted-foreground">
                <span className={`font-semibold ${plan.settlementRatio >= 97 ? "text-green-600" : "text-foreground"}`}>
                  {plan.settlementRatio}%
                </span> Claims
              </div>
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-base font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                ₹{(plan.price / 1000).toFixed(1)}k
              </div>
              <div className="text-[9px] text-muted-foreground">per year</div>
            </div>
          </div>

          {/* Compact Details */}
          <div className="flex items-center gap-2 text-[10px] mb-1">
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted/40 border border-border/30">
              <span className="text-muted-foreground">IDV:</span>
              <span className="font-semibold">₹{(plan.idv / 1000).toFixed(0)}k</span>
            </div>
            <div className="flex items-center gap-1 px-1.5 py-0.5 rounded bg-muted/40 border border-border/30">
              <span className="text-muted-foreground">Garages:</span>
              <span className="font-semibold">{(plan.garages / 1000).toFixed(1)}k</span>
            </div>
          </div>

          {/* Addons - Simple count only */}
          {appliedAddons.length > 0 && (
            <div className="flex items-center gap-1 text-[10px] text-primary font-semibold">
              <Shield className="size-2.5" />
              <span>{appliedAddons.length} Add-on{appliedAddons.length > 1 ? 's' : ''} included</span>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-1">
            <Button onClick={() => onBuy(plan.id)} size="sm" className="flex-1 h-7 text-[10px] shadow-md font-semibold">
              Buy Now →
            </Button>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" onClick={() => onView(plan.id)} className="h-7 px-2 text-[10px]">
                  Details
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl w-[calc(100%-2rem)] max-h-[85vh] overflow-y-auto scrollbar-hide">
                <DialogHeader>
                  <div className="flex items-center gap-3">
                    <div className="relative flex items-center justify-center size-12 rounded-lg bg-white border border-border/50 p-2 shadow-sm">
                      <img 
                        src={logoUrl} 
                        alt={`${plan.insurer} logo`} 
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.currentTarget.src = "/insurer-logo.jpg"
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <DialogTitle className="text-xl font-bold">{plan.insurer}</DialogTitle>
                      <DialogDescription className="text-xs mt-0.5">
                        {plan.settlementRatio}% Claim Settlement • {plan.garages.toLocaleString()} Garages
                      </DialogDescription>
                    </div>
                  </div>
                </DialogHeader>
                
                <div className="grid gap-4">
                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-3">
                      <div className="text-xs text-muted-foreground mb-1">Premium</div>
                      <div className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                        ₹{plan.price.toLocaleString()}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">≈ ₹{perMonth.toLocaleString()}/mo</div>
                    </div>
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-3">
                      <div className="text-xs text-muted-foreground mb-1">IDV (Insured Value)</div>
                      <div className="text-lg font-bold">₹{plan.idv.toLocaleString()}</div>
                    </div>
                  </div>

                  {/* Coverage Details */}
                  <div className="rounded-lg border border-border/50 bg-card p-3">
                    <div className="text-sm font-semibold mb-3 flex items-center gap-2">
                      <Shield className="size-4 text-primary" />
                      Coverage Details
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Cashless Garages</span>
                        <span className="font-semibold">{plan.garages.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Claim Settlement</span>
                        <span className={`font-semibold ${plan.settlementRatio >= 97 ? 'text-green-600' : ''}`}>
                          {plan.settlementRatio}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Add-ons Section - Full List */}
                  {appliedAddons.length > 0 && (
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Shield className="size-4 text-primary" />
                        <span className="text-sm font-semibold text-primary">
                          {appliedAddons.length} Add-on{appliedAddons.length > 1 ? 's' : ''} Included
                        </span>
                      </div>
                      <div className="grid gap-2">
                        {appliedAddons.map((addonKey) => {
                          const addon = ADDONS[addonKey]
                          if (!addon) return null
                          return (
                            <div 
                              key={addonKey} 
                              className="flex items-start gap-2 p-2 rounded-lg bg-background/50 border border-primary/20"
                            >
                              <Check className="size-4 text-primary mt-0.5 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <div className="font-medium text-sm text-foreground">{addon.name}</div>
                                <div className="text-xs text-muted-foreground mt-0.5">{addon.description}</div>
                              </div>
                              <div className="text-xs font-semibold text-primary flex-shrink-0">
                                +₹{addon.price}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                  
                  <Button onClick={() => onBuy(plan.id)} className="w-full font-semibold h-10 shadow-lg" size="lg">
                    Buy This Plan →
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </Card>

      {/* Desktop/Tablet View - Keep original design */}
      <Card className="hidden md:flex relative overflow-hidden flex-col group hover:shadow-lg transition-all duration-200 h-full shadow-md border-border/80 bg-card hover:border-primary/30">
        {/* Checkbox - Top Right */}
        <div className="absolute top-2 right-2 z-10">
          <Checkbox 
            checked={checked} 
            aria-label="Select for comparison" 
            onCheckedChange={() => onToggle(plan.id)}
            className="transition-transform hover:scale-110 h-4 w-4 bg-background border-2 shadow-sm"
          />
        </div>

        <div className="flex flex-col h-full">
          {/* Header - Logo and Insurer */}
          <CardHeader className="pb-2 pt-3">
          <div className="flex flex-col items-center text-center gap-2">
            <div className="relative flex items-center justify-center size-16 rounded-xl bg-white border-2 border-border/50 p-2 shadow-sm">
              <img 
                src={logoUrl} 
                alt={`${plan.insurer} logo`} 
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.currentTarget.src = "/insurer-logo.jpg"
                }}
              />
            </div>
            <div className="w-full">
              <div className="flex items-center justify-center gap-1.5 mb-1">
                <h3 className="font-bold text-sm leading-tight">{plan.insurer}</h3>
              </div>
              <div className="text-xs text-muted-foreground">
                <span className={`font-semibold ${plan.settlementRatio >= 97 ? "text-green-600" : "text-foreground"}`}>
                  {plan.settlementRatio}%
                </span> Claim Settlement
              </div>
            </div>
          </div>
        </CardHeader>

        {/* Content - Price and Details */}
        <CardContent className="flex-1 px-3 pb-3 space-y-2">
          {/* Price */}
          <div className="text-center p-2 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
            <div className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ₹{plan.price.toLocaleString()}
            </div>
          </div>

          {/* Details Grid */}
          <div className="grid grid-cols-2 gap-2">
            <div className="px-2 py-1.5 rounded-lg bg-muted/40 border border-border/30 text-center">
              <div className="text-muted-foreground mb-0.5 text-[11px]">IDV</div>
              <div className="font-semibold text-sm">₹{(plan.idv / 1000).toFixed(0)}k</div>
            </div>
            <div className="px-2 py-1.5 rounded-lg bg-muted/40 border border-border/30 text-center">
              <div className="text-muted-foreground mb-0.5 text-[11px]">Garages</div>
              <div className="font-semibold text-sm">{(plan.garages / 1000).toFixed(1)}k</div>
            </div>
          </div>

          {/* Add-ons - Simple count with visual indicator */}
          {appliedAddons.length > 0 && (
            <div className="flex items-center justify-center gap-1 px-2 py-1 rounded-lg bg-primary/5 border border-primary/20">
              <Shield className="size-3 text-primary" />
              <span className="text-xs font-semibold text-primary">
                {appliedAddons.length} Add-on{appliedAddons.length > 1 ? 's' : ''} included
              </span>
            </div>
          )}
        </CardContent>

        {/* Footer - Actions */}
        <div className="px-3 pb-3 pt-0 space-y-1.5">
          <Button onClick={() => onBuy(plan.id)} size="sm" className="w-full shadow-lg font-semibold text-xs h-8">
            Buy Now →
          </Button>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="ghost" size="sm" onClick={() => onView(plan.id)} className="w-full text-[11px] h-7 hover:bg-primary/5">
                View Details
              </Button>
            </DialogTrigger>
          <DialogContent className="sm:max-w-2xl w-[calc(100%-2rem)] max-h-[85vh] overflow-y-auto scrollbar-hide">
            <DialogHeader>
              <div className="flex items-center gap-3">
                <div className="relative flex items-center justify-center size-12 rounded-lg bg-white border border-border/50 p-2 shadow-sm">
                  <img 
                    src={logoUrl} 
                    alt={`${plan.insurer} logo`} 
                    className="w-full h-full object-contain"
                    onError={(e) => {
                      e.currentTarget.src = "/insurer-logo.jpg"
                    }}
                  />
                </div>
                <div className="flex-1">
                  <DialogTitle className="text-xl font-bold">{plan.insurer}</DialogTitle>
                  <DialogDescription className="text-xs mt-0.5">
                    {plan.settlementRatio}% Claim Settlement • {plan.garages.toLocaleString()} Garages
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>
            
            <div className="grid gap-4">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-border/50 bg-muted/20 p-3">
                  <div className="text-xs text-muted-foreground mb-1">Premium</div>
                  <div className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    ₹{plan.price.toLocaleString()}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">≈ ₹{perMonth.toLocaleString()}/mo</div>
                </div>
                <div className="rounded-lg border border-border/50 bg-muted/20 p-3">
                  <div className="text-xs text-muted-foreground mb-1">IDV (Insured Value)</div>
                  <div className="text-lg font-bold">₹{plan.idv.toLocaleString()}</div>
              </div>
              </div>

              {/* Coverage Details */}
              <div className="rounded-lg border border-border/50 bg-card p-3">
                <div className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Shield className="size-4 text-primary" />
                  Coverage Details
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Cashless Garages</span>
                    <span className="font-semibold">{plan.garages.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Claim Settlement</span>
                    <span className={`font-semibold ${plan.settlementRatio >= 97 ? 'text-green-600' : ''}`}>
                      {plan.settlementRatio}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Add-ons Section - Full List */}
              {appliedAddons.length > 0 && (
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield className="size-4 text-primary" />
                    <span className="text-sm font-semibold text-primary">
                      {appliedAddons.length} Add-on{appliedAddons.length > 1 ? 's' : ''} Included
                    </span>
                  </div>
                  <div className="grid gap-2">
                    {appliedAddons.map((addonKey) => {
                      const addon = ADDONS[addonKey]
                      if (!addon) return null
                      return (
                        <div 
                          key={addonKey} 
                          className="flex items-start gap-2 p-2 rounded-lg bg-background/50 border border-primary/20"
                        >
                          <Check className="size-4 text-primary mt-0.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm text-foreground">{addon.name}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">{addon.description}</div>
                          </div>
                          <div className="text-xs font-semibold text-primary flex-shrink-0">
                            +₹{addon.price}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Inclusions & Exclusions */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-lg border border-border/50 bg-green-500/5 p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Check className="size-4 text-green-600" />
                    <span className="text-sm font-semibold text-green-700">What's Covered</span>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {(plan.inclusions?.length
                      ? plan.inclusions
                      : ["Own damage", "Third-party liability", "Personal accident cover"]
                    ).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-green-600 mt-0.5">•</span>
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-border/50 bg-red-500/5 p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <X className="size-4 text-red-600" />
                    <span className="text-sm font-semibold text-red-700">What's Not Covered</span>
                  </div>
                  <ul className="space-y-1.5 text-xs">
                    {(plan.exclusions?.length
                      ? plan.exclusions
                      : ["Drunk driving", "Unauthorized use", "Wear and tear"]
                    ).map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="text-red-600 mt-0.5">•</span>
                        <span className="text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Price Breakdown */}
              {plan.breakdown && (
                <div className="rounded-lg border border-border/50 bg-muted/20 p-3">
                  <div className="flex items-center gap-2 mb-3">
                    <Info className="size-4 text-primary" />
                    <span className="text-sm font-semibold">Price Breakdown</span>
                  </div>
                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between py-1">
                      <span className="text-muted-foreground">Base Premium</span>
                      <span className="font-medium">₹{plan.breakdown.base.toLocaleString()}</span>
                    </div>
                    {plan.breakdown.addons > 0 && (
                      <div className="flex items-center justify-between py-1">
                        <span className="text-muted-foreground">Add-ons</span>
                        <span className="font-medium text-blue-600">+ ₹{plan.breakdown.addons.toLocaleString()}</span>
                    </div>
                  )}
                  {plan.breakdown.ncb > 0 && (
                      <div className="flex items-center justify-between py-1">
                        <span className="text-muted-foreground">NCB Discount ({plan.breakdown.ncbPct}%)</span>
                        <span className="font-medium text-green-600">− ₹{plan.breakdown.ncb.toLocaleString()}</span>
                    </div>
                  )}
                  {plan.breakdown.discount > 0 && (
                      <div className="flex items-center justify-between py-1">
                        <span className="text-muted-foreground">Special Discount</span>
                        <span className="font-medium text-green-600">− ₹{plan.breakdown.discount.toLocaleString()}</span>
                    </div>
                  )}
                    <div className="flex items-center justify-between py-1 border-t border-border/50 mt-2 pt-2">
                    <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-medium">₹{plan.breakdown.subtotal.toLocaleString()}</span>
                  </div>
                    <div className="flex items-center justify-between py-1">
                    <span className="text-muted-foreground">GST ({plan.breakdown.gstPct}%)</span>
                      <span className="font-medium">+ ₹{plan.breakdown.gst.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between py-2 border-t border-border/50 mt-2 pt-2 bg-primary/5 -mx-3 px-3 rounded-b-lg">
                      <span className="font-semibold text-sm">Total Premium</span>
                      <span className="font-bold text-base bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                        ₹{plan.breakdown.total.toLocaleString()}
                      </span>
                  </div>
                  </div>
                </div>
              )}
              
              {/* Action Button */}
              <Button onClick={() => onBuy(plan.id)} className="w-full font-semibold h-10 shadow-lg" size="lg">
                Buy This Plan →
              </Button>
            </div>
          </DialogContent>
          </Dialog>
        </div>
      </div>
    </Card>
    </>
  )
}
