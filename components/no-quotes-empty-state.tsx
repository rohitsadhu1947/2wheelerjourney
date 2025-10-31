"use client"

import { SearchX, RefreshCw, Phone, ShieldAlert, ArrowLeft, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"

interface NoQuotesEmptyStateProps {
  planType?: string
  onRetry?: () => void
  onContactSupport?: () => void
}

export function NoQuotesEmptyState({ 
  planType, 
  onRetry,
  onContactSupport 
}: NoQuotesEmptyStateProps) {
  const isFilteredView = !!planType
  
  return (
    <div className="flex items-center justify-center min-h-[400px] w-full animate-fade-in">
      <div className="max-w-3xl w-full mx-auto px-4">
        <div className="relative rounded-2xl border border-border/50 bg-gradient-to-br from-card via-card to-muted/20 shadow-xl overflow-hidden">
          {/* Decorative Background Elements */}
          <div className="absolute inset-0 opacity-20">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-gradient-to-tr from-accent/20 to-transparent rounded-full blur-3xl"></div>
          </div>
          
          {/* Content Container */}
          <div className="relative p-6 md:p-8 text-center">
            {/* Icon Section */}
            <div className="mb-6 flex justify-center">
              <div className="relative">
                {/* Animated Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-full blur-xl animate-pulse"></div>
                
                {/* Main Icon Container */}
                <div className="relative size-20 md:size-24 rounded-xl bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5 flex items-center justify-center border-2 border-primary/20 shadow-md backdrop-blur-sm">
                  <div className="absolute inset-2 rounded-lg bg-gradient-to-br from-background/50 to-transparent"></div>
                  <SearchX className="relative size-10 md:size-12 text-primary/70 animate-pulse" strokeWidth={1.5} />
                </div>

                {/* Floating Badge */}
                <div className="absolute -top-1 -right-1 size-8 rounded-lg bg-gradient-to-br from-orange-500/90 to-red-500/90 flex items-center justify-center shadow-md border-2 border-background animate-bounce">
                  <ShieldAlert className="size-4 text-white" strokeWidth={2} />
                </div>
              </div>
            </div>

            {/* Text Content */}
            <div className="space-y-3 mb-6">
              <h3 className="text-xl md:text-2xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                No Quotes Available
              </h3>
              
              <p className="text-sm md:text-base text-muted-foreground leading-relaxed max-w-xl mx-auto">
                {isFilteredView ? (
                  <>
                    We couldn't find any <span className="font-bold text-primary">{planType}</span> insurance quotes for your vehicle at the moment.
                  </>
                ) : (
                  <>
                    We couldn't find any insurance quotes for your vehicle right now. This might be due to vehicle specifications or temporary service unavailability.
                  </>
                )}
              </p>

              {/* Info Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-w-xl mx-auto mt-4">
                <div className="p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 text-left">
                  <div className="flex items-start gap-2">
                    <div className="p-1.5 rounded-md bg-blue-500/10">
                      <Sparkles className="size-3.5 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-foreground mb-0.5">Try Refreshing</div>
                      <div className="text-[10px] text-muted-foreground">Click retry to fetch fresh quotes</div>
                    </div>
                  </div>
                </div>
                
                <div className="p-3 rounded-lg bg-purple-500/5 border border-purple-500/20 text-left">
                  <div className="flex items-start gap-2">
                    <div className="p-1.5 rounded-md bg-purple-500/10">
                      <Phone className="size-3.5 text-purple-600" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-foreground mb-0.5">Need Help?</div>
                      <div className="text-[10px] text-muted-foreground">Our support team is here for you</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-2 justify-center items-center">
              {onRetry && (
                <Button 
                  onClick={onRetry}
                  size="default"
                  className="gap-2 shadow-md min-w-[140px] bg-gradient-to-r from-primary to-accent hover:shadow-lg transition-all duration-300 group"
                >
                  <RefreshCw className="size-3.5 group-hover:rotate-180 transition-transform duration-500" />
                  Try Again
                </Button>
              )}
              
              {onContactSupport && (
                <Button 
                  onClick={onContactSupport}
                  variant="outline"
                  size="default"
                  className="gap-2 min-w-[140px] border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300"
                >
                  <Phone className="size-3.5" />
                  Contact Support
                </Button>
              )}
            </div>

            {/* Footer Note */}
            {isFilteredView ? (
              <div className="mt-6 pt-4 border-t border-border/50">
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <ArrowLeft className="size-3" />
                  <span>Try selecting a different plan type or refresh the page</span>
                </div>
              </div>
            ) : (
              <div className="mt-6 pt-4 border-t border-border/50">
                <p className="text-[10px] text-muted-foreground max-w-md mx-auto">
                  If this issue persists, please contact our support team. We're here to help you find the best insurance coverage for your vehicle.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

