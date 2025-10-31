"use client"

import * as React from "react"
import { Card, CardContent } from "@/components/ui/card"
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
import { getCoverageInfo } from "@/lib/utils/coverage"
import { useIsMobile } from "@/hooks/use-mobile"
import { Shield, Check, X, Info } from "lucide-react"
import { type Plan } from "./plan-card"

// Insurer logo mapping - Using CloudFront CDN URLs
const INSURER_LOGOS: Record<string, string> = {
  "ICICI Lombard": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/15_ICIC_LOMBARD.png",
  "Digit Insurance": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/12_godigit.jpg",
  "HDFC ERGO": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/14_HDFC_ERGO.png",
  "Bajaj Allianz": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/16_Bajaj_Allianz.png",
  "Kotak General Insurance": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/30_kotakLife.png",
  "Tata AIG": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/22_TATA_AIG.png",
}

export function HorizontalPlanCard({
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
  selectedCoverages?: string[]
  globalCoverages?: string[]
}) {
  const isMobile = useIsMobile()
  const logoUrl = INSURER_LOGOS[plan.insurer] || "/insurer-logo.jpg"
  
  // Count number of applicable coverages from global selection
  const coveragesCount = selectedCoverages.length
  
  // Count coverages NOT supported by this insurer but selected globally
  const unsupportedCount = globalCoverages.filter(code => 
    !selectedCoverages.includes(code)
  ).length

  return (
    <Card className="relative overflow-hidden group hover:shadow-xl transition-all duration-300 ease-out border-border/80 bg-card hover:border-primary/30 will-change-transform">
      {/* Checkbox - Top Right */}
      <div className="absolute top-2.5 right-2.5 z-10">
        <Checkbox 
          checked={checked} 
          aria-label="Select for comparison" 
          onCheckedChange={() => onToggle(plan.id)}
          className="transition-transform hover:scale-110 h-4 w-4 bg-background border-2 shadow-sm"
        />
      </div>

      <CardContent className="p-3">
        {/* Main Horizontal Layout - Fully Responsive */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-3">
          {/* Logo + Plan Info */}
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 w-full sm:w-auto">
            {/* Logo */}
            <div className="flex-shrink-0">
              <div className="relative flex items-center justify-center size-12 sm:size-16 rounded-lg bg-white border border-border/50 p-2 shadow-sm">
                <img 
                  src={logoUrl} 
                  alt={`${plan.insurer} logo`} 
                  className="w-full h-full object-contain"
                  onError={(e) => {
                    e.currentTarget.src = "/insurer-logo.jpg"
                  }}
                />
              </div>
            </div>

            {/* Plan Info - Compact */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h3 className="font-bold text-sm sm:text-base leading-none">{plan.insurer}</h3>
                {plan.premiumBreakup?.ncbPercentage && plan.premiumBreakup.ncbPercentage > 0 && (
                  <Badge variant="secondary" className="text-[9px] px-1.5 py-0 h-4 font-semibold bg-green-500/10 text-green-700 border-green-500/20">
                    {plan.premiumBreakup.ncbPercentage}% NCB
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 text-[9px] sm:text-[10px] text-muted-foreground flex-wrap">
                <span className={`font-semibold ${plan.settlementRatio >= 97 ? "text-green-600" : ""}`}>
                  {plan.settlementRatio}% Settlement
                </span>
                <span className="hidden sm:inline">•</span>
                <span>{(plan.garages / 1000).toFixed(1)}k Garages</span>
                <span className="hidden sm:inline">•</span>
                <span>IDV: ₹{(plan.idv / 1000).toFixed(0)}k</span>
              </div>
            </div>
          </div>

          {/* Price + Actions - Responsive Layout */}
          <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto justify-between sm:justify-end flex-shrink-0">
            {/* Price - Compact */}
            <div className="text-left sm:text-right">
              <div className="text-lg sm:text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent leading-none">
                ₹{plan.price.toLocaleString()}
              </div>
            </div>

            {/* Action Buttons - Compact */}
            <div className="flex gap-1.5">
              <Sheet>
                <SheetTrigger asChild>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => onView(plan.id)} 
                    className="h-7 sm:h-8 px-2 sm:px-3 text-[10px] sm:text-xs"
                  >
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

                    {/* Coverage/Add-ons Section */}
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

                    <Button onClick={() => onBuy(plan.id)} className="w-full font-semibold h-11 shadow-lg" size="lg">
                      Buy This Plan →
                    </Button>
                  </div>
                </SheetContent>
              </Sheet>
              
              <Button 
                onClick={() => onBuy(plan.id)} 
                size="sm" 
                className="h-7 sm:h-8 px-3 sm:px-4 shadow-md font-semibold text-[10px] sm:text-xs"
              >
                Buy Now →
              </Button>
            </div>
          </div>
        </div>

        {/* Selected Add-ons Section - Ultra Compact & Responsive */}
        {selectedCoverages.length > 0 && plan.premiumBreakup?.coverages && (
          <div className="mt-2 pt-2 border-t border-border/30">
            <div className="flex flex-wrap gap-1 sm:gap-1.5">
              {plan.premiumBreakup.coverages
                .filter(c => selectedCoverages.includes(c.coverageCode))
                .map((coverage) => {
                  const coverageInfo = getCoverageInfo(coverage.coverageCode)
                  return (
                    <div 
                      key={coverage.coverageCode}
                      className="inline-flex items-center gap-0.5 sm:gap-1 px-1.5 sm:px-2 py-0.5 rounded-md bg-primary/10 border border-primary/20 text-[9px] sm:text-[10px] font-medium text-foreground"
                    >
                      <Check className="size-2 sm:size-2.5 text-primary flex-shrink-0" />
                      <span className="truncate">{coverageInfo?.name || coverage.coverageCode}</span>
                    </div>
                  )
                })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
