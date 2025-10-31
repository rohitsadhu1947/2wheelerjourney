"use client"

import * as React from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Switch } from "@/components/ui/switch"
import { getCoverageInfo, extractUserSelectableCoverages } from "@/lib/utils/coverage"
import { useIsMobile } from "@/hooks/use-mobile"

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
  // API response fields
  quotePlanId?: number
  insurerCode?: string
  inspectionRequired?: boolean
  idvRange?: {
    min: number
    max: number
    default: number
  }
  premium?: any,
  premiumBreakup?: {
    basicODPremium?: number
    basicTPPremium?: number
    netTPPremium?: number
    netODPremium?: number
    noClaimBonus?: number
    ncbPercentage?: number
    gst?: number
    breakInLoading?: number
    payUDiscount?: number
    notes?: string
    coverages?: Array<{
      coverageCode: string
      coverageAmount: number
      coverageValue: string
    }>
  }
  // Calculated premium details (for manual-fetch mode)
  calculatedPremium?: {
    basePremium: number
    coveragesTotal: number
    subtotal: number
    gst: number
    total: number
  }
  // Dynamic premium details (for dynamic-pricing mode)
  dynamicPremium?: {
    basePremium: number // OD + TP only
    addonsTotal: number // Sum of selected coverage amounts
    subtotal: number // basePremium + addonsTotal
    gst: number // 18% of subtotal
    total: number // subtotal + gst
    selectedCoverages: Array<{
      code: string
      name: string
      amount: number
    }>
  }
  // Applicable coverages from global selection that this insurer supports
  applicableCoverages?: string[]
  // Selected coverages (for comparison and display)
  selectedCoverages?: string[]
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

// Helper to format coverage code to readable name
const formatCoverageName = (code: string): string => {
  const mapping: Record<string, string> = {
    'roadsideAssistance': 'Roadside Assistance',
    'consumable': 'Consumables',
    'tyreProtection': 'Tyre Protection',
    'rimProtection': 'Rim Protection',
    'invoiceCover': 'Invoice Cover',
    'engineProtection': 'Engine Protection',
    'zeroDep': 'Zero Depreciation',
    'lossOfPersonalBelongings': 'Loss of Personal Belongings',
    'PACover': 'Personal Accident Cover',
    'llPaidDriver': 'Legal Liability - Paid Driver',
    'unnamedPaidDriver': 'Unnamed Paid Driver',
    'electricalAccessories': 'Electrical Accessories',
    'nonElectricalAccessories': 'Non-Electrical Accessories',
    'externalBiFuelKit': 'External Bi-Fuel Kit',
    'PACoverUnnamedPassengers': 'PA Cover - Unnamed Passengers',
    'llemployee': 'Legal Liability - Employee',
    'tppd': 'Third Party Property Damage',
  }
  return mapping[code] || code.replace(/([A-Z])/g, ' $1').trim()
}

export function PlanCard({
  plan,
  checked,
  onToggle,
  onView,
  onBuy,
  selectedCoverages = [],
  globalCoverages = [],
}: {
  plan: Plan
  checked: boolean
  onToggle: (id: string) => void
  onView: (id: string) => void
  onBuy: (id: string) => void
  selectedCoverages?: string[] // Applicable coverages for this insurer
  globalCoverages?: string[] // All globally selected coverages
}) {
  const isMobile = useIsMobile()
  const perMonth = Math.max(1, Math.round(plan.price / 12))
  const logoUrl = INSURER_LOGOS[plan.insurer] || "/insurer-logo.jpg"
  
  // Count number of applicable coverages from global selection
  const coveragesCount = selectedCoverages.length
  
  // Count coverages NOT supported by this insurer but selected globally
  const unsupportedCount = globalCoverages.filter(code => 
    !selectedCoverages.includes(code)
  ).length
  
  return (
    <>
      {/* Mobile Redesigned View */}
      <Card className="md:hidden relative overflow-hidden group hover:shadow-lg transition-all duration-300 ease-out shadow-md border-border/80 bg-card hover:border-primary/30 will-change-transform">
        <CardHeader className="p-2.5 pb-2">
          {/* Top Row */}
          <div className="flex items-start gap-2.5">
            <img 
              src={logoUrl} 
              alt={`${plan.insurer} logo`} 
              className="size-16 rounded-lg object-contain bg-white border border-border/50 p-2 flex-shrink-0"
              onError={(e) => {
                e.currentTarget.src = "/insurer-logo.jpg"
              }}
            />
            <div className="flex-1 min-w-0 space-y-0.5">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-bold text-sm leading-tight">{plan.insurer}</h3>
                <Checkbox 
                  checked={checked} 
                  aria-label="Select for comparison" 
                  onCheckedChange={() => onToggle(plan.id)}
                  className="h-4 w-4 bg-background border-2 shadow-sm flex-shrink-0"
                />
              </div>
              <div className="flex items-center gap-1.5">
                <Badge variant="secondary" className="text-[9px] h-3.5 px-1.5 py-0 font-medium">
                  {plan.planType === "comprehensive" ? "Comp." : plan.planType === "third-party" ? "TP" : "OD"}
                </Badge>
                <span className="text-[9px] text-muted-foreground">
                  {plan.settlementRatio}% Claims
                </span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-2.5 pt-0 space-y-2">
          {/* Price Section */}
          <div className="p-2 rounded-lg bg-primary/5 border border-primary/20">
            <div className="flex items-baseline justify-between">
              <div>
                <div className="text-[10px] text-muted-foreground mb-0.5">Premium</div>
                <div className="text-lg font-bold leading-tight">₹{plan.price.toLocaleString()}</div>
                {plan.premiumBreakup?.ncbPercentage && plan.premiumBreakup.ncbPercentage > 0 && (
                  <div className="text-[9px] text-green-600 font-medium mt-0.5">
                    {plan.premiumBreakup.ncbPercentage}% NCB Applied
              </div>
                )}
              </div>

            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 gap-1.5">
            <div className="p-2 rounded-md bg-muted/50 border border-border/50">
              <div className="text-[9px] text-muted-foreground mb-0.5">IDV Value</div>
              <div className="text-sm font-semibold leading-tight">₹{(plan.idv / 100000).toFixed(1)}L</div>
            </div>
            <div className="p-2 rounded-md bg-muted/50 border border-border/50">
              <div className="text-[9px] text-muted-foreground mb-0.5">Garages</div>
              <div className="text-sm font-semibold leading-tight">{(plan.garages / 1000).toFixed(1)}K+</div>
            </div>
          </div>

          {/* Add-ons Badge */}
          {coveragesCount > 0 && (
            <div className="flex items-center gap-1 px-2 py-1.5 rounded-md bg-green-500/5 border border-green-500/20">
              <Shield className="size-3 text-green-600 flex-shrink-0" />
              <span className="text-[10px] text-green-700 dark:text-green-400 font-medium">
                {coveragesCount} Add-on{coveragesCount > 1 ? 's' : ''} selected
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-1.5">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" onClick={() => onView(plan.id)} className="flex-1 h-8 text-[11px] font-medium">
                  Details
                </Button>
              </SheetTrigger>
              <SheetContent side={isMobile ? "bottom" : "right"} className="h-[95vh] md:h-auto md:max-w-lg overflow-y-auto">
                <SheetHeader>
                  <div className="flex items-center gap-3">
                    <div className="relative flex items-center justify-center size-16 rounded-lg bg-white border border-border/50 p-2 shadow-sm">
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
                      <SheetTitle className="text-xl font-bold">{plan.insurer}</SheetTitle>
                      <SheetDescription className="text-xs mt-0.5">
                        {plan.settlementRatio}% Claim Settlement • {plan.garages.toLocaleString()} Garages
                      </SheetDescription>
                    </div>
                  </div>
                </SheetHeader>
                
                <div className="grid gap-4 px-6 pb-6">
                  {/* Quick Stats */}
                  <div className="grid grid-cols-2 gap-2">
                    <div className="rounded-lg border border-border/50 bg-muted/20 p-3">
                      <div className="text-xs text-muted-foreground mb-1">Premium</div>
                      <div className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                        ₹{plan.price.toLocaleString()}
                      </div>
                     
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

                  {/* Premium Breakdown */}
                  {(plan.calculatedPremium || plan.dynamicPremium) && (
                    <div className="rounded-lg border border-border/50 bg-card p-4">
                      <div className="text-sm font-semibold mb-3">Premium Breakdown</div>
                      <div className="space-y-2.5">
                        {/* Base Premium (OD + TP without add-ons) */}
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Base Premium (OD + TP)</span>
                          <span className="font-semibold">
                            ₹{(plan.dynamicPremium?.basePremium || plan.calculatedPremium?.basePremium || 0).toLocaleString()}
                          </span>
                        </div>
                        
                        {/* NCB Discount if applicable (already included in base premium) */}
                        {plan.premiumBreakup?.noClaimBonus && plan.premiumBreakup.noClaimBonus < 0 && (
                          <div className="flex justify-between text-sm text-muted-foreground">
                            <span className="flex items-center gap-1 text-xs">
                              (includes NCB discount
                              {plan.premiumBreakup.ncbPercentage && (
                                <span>{plan.premiumBreakup.ncbPercentage}%</span>
                              )}
                              )
                            </span>
                            <span className="text-xs text-green-600">
                              -₹{Math.abs(plan.premiumBreakup.noClaimBonus).toLocaleString()}
                            </span>
                          </div>
                        )}
                        
                        {/* Dynamic Mode: Show individual selected add-ons */}
                        {plan.dynamicPremium && plan.dynamicPremium.selectedCoverages.length > 0 && (
                          <>
                            <div className="text-xs font-semibold text-muted-foreground mt-3 mb-1.5">
                              Selected Add-ons ({plan.dynamicPremium.selectedCoverages.length})
                            </div>
                            {plan.dynamicPremium.selectedCoverages.map((coverage) => (
                              <div key={coverage.code} className="flex justify-between text-sm pl-2">
                                <span className="text-muted-foreground text-xs">• {coverage.name}</span>
                                <span className="font-medium text-xs text-primary">
                                  +₹{coverage.amount.toLocaleString()}
                                </span>
                              </div>
                            ))}
                          </>
                        )}
                        
                        {/* Manual Mode: Show total add-ons */}
                        {plan.calculatedPremium && plan.calculatedPremium.coveragesTotal > 0 && (
                          <div className="flex justify-between text-sm">
                            <span className="text-muted-foreground">
                              Add-ons ({selectedCoverages.length} selected)
                            </span>
                            <span className="font-semibold text-primary">
                              +₹{plan.calculatedPremium.coveragesTotal.toLocaleString()}
                            </span>
                          </div>
                        )}
                        
                        {/* Divider */}
                        <div className="border-t border-border/50 my-2"></div>
                        
                        {/* Subtotal */}
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">Subtotal</span>
                          <span className="font-semibold">
                            ₹{(plan.dynamicPremium?.subtotal || plan.calculatedPremium?.subtotal || 0).toLocaleString()}
                          </span>
                        </div>
                        
                        {/* GST (18%) */}
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">GST (18%)</span>
                          <span className="font-semibold">
                            ₹{(plan.dynamicPremium?.gst || plan.calculatedPremium?.gst || 0).toLocaleString()}
                          </span>
                        </div>
                        
                        {/* Total */}
                        <div className="border-t-2 border-border/50 pt-2 mt-2">
                          <div className="flex justify-between">
                            <span className="font-bold text-base">Total Premium</span>
                            <span className="font-bold text-base bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                              ₹{(plan.dynamicPremium?.total || plan.calculatedPremium?.total || plan.price).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Coverage/Add-ons Section - Show only applicable coverages from global selection */}
                  {plan.premiumBreakup?.coverages && selectedCoverages.length > 0 && (
                    <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                        <Shield className="size-4 text-primary" />
                        <span className="text-sm font-semibold text-primary">
                            Selected Add-ons (Supported)
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {selectedCoverages.length} included
                        </span>
                      </div>
                      
                      {/* Show applicable coverages */}
                      <div className="grid gap-2 max-h-[300px] overflow-y-auto pr-1">
                        {plan.premiumBreakup.coverages
                          .filter(c => selectedCoverages.includes(c.coverageCode))
                          .map((coverage) => {
                            const coverageInfo = getCoverageInfo(coverage.coverageCode)
                            
                          return (
                            <div 
                                key={coverage.coverageCode} 
                                className="flex items-start gap-2 p-2.5 rounded-lg border bg-primary/10 border-primary/30"
                            >
                              <Check className="size-4 text-primary mt-0.5 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <span className="font-medium text-sm text-foreground">
                                      {coverageInfo?.name || coverage.coverageCode}
                                    </span>
                                    <span className="text-xs font-semibold text-primary">
                                      +₹{coverage.coverageAmount}
                                    </span>
                                  </div>
                                  {coverageInfo?.description && (
                                    <div className="text-xs text-muted-foreground">
                                      {coverageInfo.description}
                              </div>
                                  )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                      
                      {/* Show unsupported coverages warning if any */}
                      {unsupportedCount > 0 && (
                        <div className="mt-3 p-2.5 rounded-lg bg-orange-500/10 border border-orange-500/20">
                          <div className="flex items-start gap-2">
                            <Info className="size-4 text-orange-600 mt-0.5 flex-shrink-0" />
                            <div className="text-xs text-orange-700 dark:text-orange-400">
                              {unsupportedCount} selected add-on{unsupportedCount > 1 ? 's are' : ' is'} not supported by this insurer
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <Button onClick={() => onBuy(plan.id)} className="w-full font-semibold h-10 shadow-lg" size="lg">
                    Buy This Plan →
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
            <Button onClick={() => onBuy(plan.id)} size="sm" className="flex-1 h-8 text-[11px] shadow-md font-semibold rounded-md">
              Buy Now →
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Desktop/Tablet View - Keep original design */}
      <Card className="hidden md:flex relative overflow-hidden flex-col group hover:shadow-lg transition-all duration-300 ease-out h-full shadow-md border-border/80 bg-card hover:border-primary/30 will-change-transform">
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
            <div className="relative flex items-center justify-center size-24 rounded-xl bg-white border-2 border-border/50 p-3 shadow-sm">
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
            {plan.premiumBreakup?.ncbPercentage && plan.premiumBreakup.ncbPercentage > 0 && (
              <div className="text-[9px] text-green-600 font-medium mt-1">
                {plan.premiumBreakup.ncbPercentage}% NCB
              </div>
            )}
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
          {coveragesCount > 0 && (
            <div className="flex items-center justify-center gap-1 px-2 py-1 rounded-lg bg-primary/5 border border-primary/20">
              <Shield className="size-3 text-primary" />
              <span className="text-xs font-semibold text-primary">
                {coveragesCount} Add-on{coveragesCount > 1 ? 's' : ''} selected
              </span>
            </div>
          )}
        </CardContent>

        {/* Footer - Actions */}
        <div className="px-3 pb-3 pt-0 space-y-1.5">
          <Button onClick={() => onBuy(plan.id)} size="sm" className="w-full shadow-lg font-semibold text-xs h-8 rounded-md">
            Buy Now →
          </Button>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="sm" onClick={() => onView(plan.id)} className="w-full text-[11px] h-7 hover:bg-primary/5">
                View Details
              </Button>
            </SheetTrigger>
          <SheetContent side={isMobile ? "bottom" : "right"} className="overflow-y-auto">
            <SheetHeader>
              <div className="flex items-center gap-3">
                <div className="relative flex items-center justify-center size-16 rounded-lg bg-white border border-border/50 p-2 shadow-sm">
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
                  <SheetTitle className="text-xl font-bold">{plan.insurer}</SheetTitle>
                  <SheetDescription className="text-xs mt-0.5">
                    {plan.settlementRatio}% Claim Settlement • {plan.garages.toLocaleString()} Garages
                  </SheetDescription>
                </div>
              </div>
            </SheetHeader>
            
            <div className="grid gap-4 px-6 pb-6">
              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg border border-border/50 bg-muted/20 p-3">
                  <div className="text-xs text-muted-foreground mb-1">Premium</div>
                  <div className="text-lg font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    ₹{plan.price.toLocaleString()}
                  </div>
                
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

              {/* Premium Breakdown */}
              {(plan.calculatedPremium || plan.dynamicPremium) && (
                <div className="rounded-lg border border-border/50 bg-card p-4">
                  <div className="text-sm font-semibold mb-3">Premium Breakdown</div>
                  <div className="space-y-2.5">
                    {/* Base Premium (OD + TP without add-ons) */}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Base Premium (OD + TP)</span>
                      <span className="font-semibold">
                        ₹{(plan.dynamicPremium?.basePremium || plan.calculatedPremium?.basePremium || 0).toLocaleString()}
                      </span>
                    </div>
                    
                    {/* NCB Discount if applicable (already included in base premium) */}
                    {plan.premiumBreakup?.noClaimBonus && plan.premiumBreakup.noClaimBonus < 0 && (
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span className="flex items-center gap-1 text-xs">
                          (includes NCB discount
                          {plan.premiumBreakup.ncbPercentage && (
                            <span>{plan.premiumBreakup.ncbPercentage}%</span>
                          )}
                          )
                        </span>
                        <span className="text-xs text-green-600">
                          -₹{Math.abs(plan.premiumBreakup.noClaimBonus).toLocaleString()}
                        </span>
                      </div>
                    )}
                    
                    {/* Dynamic Mode: Show individual selected add-ons */}
                    {plan.dynamicPremium && plan.dynamicPremium.selectedCoverages.length > 0 && (
                      <>
                        <div className="text-xs font-semibold text-muted-foreground mt-3 mb-1.5">
                          Selected Add-ons ({plan.dynamicPremium.selectedCoverages.length})
                        </div>
                        {plan.dynamicPremium.selectedCoverages.map((coverage) => (
                          <div key={coverage.code} className="flex justify-between text-sm pl-2">
                            <span className="text-muted-foreground text-xs">• {coverage.name}</span>
                            <span className="font-medium text-xs text-primary">
                              +₹{coverage.amount.toLocaleString()}
                            </span>
                          </div>
                        ))}
                      </>
                    )}
                    
                    {/* Manual Mode: Show total add-ons */}
                    {plan.calculatedPremium && plan.calculatedPremium.coveragesTotal > 0 && (
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">
                          Add-ons ({selectedCoverages.length} selected)
                        </span>
                        <span className="font-semibold text-primary">
                          +₹{plan.calculatedPremium.coveragesTotal.toLocaleString()}
                        </span>
                      </div>
                    )}
                    
                    {/* Divider */}
                    <div className="border-t border-border/50 my-2"></div>
                    
                    {/* Subtotal */}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Subtotal</span>
                      <span className="font-semibold">
                        ₹{(plan.dynamicPremium?.subtotal || plan.calculatedPremium?.subtotal || 0).toLocaleString()}
                      </span>
                    </div>
                    
                    {/* GST (18%) */}
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">GST (18%)</span>
                      <span className="font-semibold">
                        ₹{(plan.dynamicPremium?.gst || plan.calculatedPremium?.gst || 0).toLocaleString()}
                      </span>
                    </div>
                    
                    {/* Total */}
                    <div className="border-t-2 border-border/50 pt-2 mt-2">
                      <div className="flex justify-between">
                        <span className="font-bold text-base">Total Premium</span>
                        <span className="font-bold text-base bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                          ₹{(plan.dynamicPremium?.total || plan.calculatedPremium?.total || plan.price).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Coverage/Add-ons Section - Show only applicable coverages from global selection */}
              {plan.premiumBreakup?.coverages && selectedCoverages.length > 0 && (
                <div className="rounded-lg border border-primary/20 bg-primary/5 p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                    <Shield className="size-4 text-primary" />
                    <span className="text-sm font-semibold text-primary">
                        Selected Add-ons (Supported)
                      </span>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {selectedCoverages.length} included
                    </span>
                  </div>
                  
                  {/* Show applicable coverages */}
                  <div className="grid gap-2 max-h-[300px] overflow-y-auto pr-1">
                    {plan.premiumBreakup.coverages
                      .filter(c => selectedCoverages.includes(c.coverageCode))
                      .map((coverage) => {
                        const coverageInfo = getCoverageInfo(coverage.coverageCode)
                        
                      return (
                        <div 
                            key={coverage.coverageCode} 
                            className="flex items-start gap-2 p-2.5 rounded-lg border bg-primary/10 border-primary/30"
                        >
                          <Check className="size-4 text-primary mt-0.5 flex-shrink-0" />
                          <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="font-medium text-sm text-foreground">
                                  {coverageInfo?.name || coverage.coverageCode}
                                </span>
                                <span className="text-xs font-semibold text-primary">
                                  +₹{coverage.coverageAmount}
                                </span>
                              </div>
                              {coverageInfo?.description && (
                                <div className="text-xs text-muted-foreground">
                                  {coverageInfo.description}
                          </div>
                              )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                  
                  {/* Show unsupported coverages warning if any */}
                  {unsupportedCount > 0 && (
                    <div className="mt-3 p-2.5 rounded-lg bg-orange-500/10 border border-orange-500/20">
                      <div className="flex items-start gap-2">
                        <Info className="size-4 text-orange-600 mt-0.5 flex-shrink-0" />
                        <div className="text-xs text-orange-700 dark:text-orange-400">
                          {unsupportedCount} selected add-on{unsupportedCount > 1 ? 's are' : ' is'} not supported by this insurer
                        </div>
                      </div>
                    </div>
                  )}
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

          
            
              
              {/* Action Button */}
              <Button onClick={() => onBuy(plan.id)} className="w-full font-semibold h-10 shadow-lg" size="lg">
                Buy This Plan →
              </Button>
            </div>
          </SheetContent>
          </Sheet>
        </div>
      </div>
    </Card>
    </>
  )
}

