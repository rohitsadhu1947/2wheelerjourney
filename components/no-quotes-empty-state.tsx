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
    <div className="flex items-center justify-center min-h-[500px] w-full animate-fade-in">
      <div className="max-w-4xl w-full mx-auto px-4">
        <div className="relative rounded-3xl border border-border/50 bg-gradient-to-br from-card via-card to-muted/20 shadow-2xl overflow-hidden">
          {/* Decorative Background Elements */}
          <div className="absolute inset-0 opacity-30">
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl"></div>
            <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-accent/20 to-transparent rounded-full blur-3xl"></div>
          </div>
          
          {/* Content Container */}
          <div className="relative p-8 md:p-12 text-center">
            {/* Icon Section */}
            <div className="mb-8 flex justify-center">
              <div className="relative">
                {/* Animated Background Glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-accent/30 rounded-full blur-2xl animate-pulse"></div>
                
                {/* Main Icon Container */}
                <div className="relative size-28 md:size-36 rounded-2xl bg-gradient-to-br from-primary/10 via-accent/10 to-primary/5 flex items-center justify-center border-2 border-primary/20 shadow-lg backdrop-blur-sm">
                  <div className="absolute inset-2 rounded-xl bg-gradient-to-br from-background/50 to-transparent"></div>
                  <SearchX className="relative size-14 md:size-16 text-primary/70 animate-pulse" strokeWidth={1.5} />
                </div>

                {/* Floating Badge */}
                <div className="absolute -top-2 -right-2 size-12 rounded-xl bg-gradient-to-br from-orange-500/90 to-red-500/90 flex items-center justify-center shadow-lg border-2 border-background animate-bounce">
                  <ShieldAlert className="size-6 text-white" strokeWidth={2} />
                </div>
              </div>
            </div>

            {/* Text Content */}
            <div className="space-y-4 mb-10">
              <h3 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                No Quotes Available
              </h3>
              
              <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto mt-6">
                <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/20 text-left">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-blue-500/10">
                      <Sparkles className="size-4 text-blue-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground mb-1">Try Refreshing</div>
                      <div className="text-xs text-muted-foreground">Click retry to fetch fresh quotes</div>
                    </div>
                  </div>
                </div>
                
                <div className="p-4 rounded-xl bg-purple-500/5 border border-purple-500/20 text-left">
                  <div className="flex items-start gap-3">
                    <div className="p-2 rounded-lg bg-purple-500/10">
                      <Phone className="size-4 text-purple-600" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-foreground mb-1">Need Help?</div>
                      <div className="text-xs text-muted-foreground">Our support team is here for you</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
              {onRetry && (
                <Button 
                  onClick={onRetry}
                  size="lg"
                  className="gap-2 shadow-lg min-w-[160px] bg-gradient-to-r from-primary to-accent hover:shadow-xl transition-all duration-300 group"
                >
                  <RefreshCw className="size-4 group-hover:rotate-180 transition-transform duration-500" />
                  Try Again
                </Button>
              )}
              
              {onContactSupport && (
                <Button 
                  onClick={onContactSupport}
                  variant="outline"
                  size="lg"
                  className="gap-2 min-w-[160px] border-2 hover:border-primary/50 hover:bg-primary/5 transition-all duration-300"
                >
                  <Phone className="size-4" />
                  Contact Support
                </Button>
              )}
            </div>

            {/* Footer Note */}
            {isFilteredView ? (
              <div className="mt-8 pt-6 border-t border-border/50">
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <ArrowLeft className="size-4" />
                  <span>Try selecting a different plan type or refresh the page</span>
                </div>
              </div>
            ) : (
              <div className="mt-8 pt-6 border-t border-border/50">
                <p className="text-xs text-muted-foreground max-w-xl mx-auto">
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

