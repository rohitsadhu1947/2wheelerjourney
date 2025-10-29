"use client"

import { FileQuestion, RefreshCw, Phone } from "lucide-react"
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
      <div className="max-w-3xl w-full mx-auto px-4">
        <div className="rounded-2xl border-2 border-dashed border-border/60 bg-card shadow-sm p-8 md:p-12 text-center">
          {/* Illustration */}
          <div className="mb-6 flex justify-center">
            <div className="relative">
              {/* Background Circle */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-accent/5 rounded-full blur-2xl scale-150"></div>
              
              {/* Icon Container */}
              <div className="relative size-32 md:size-40 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center border-2 border-primary/20">
                {/* Vehicle and Document Illustration */}
                <div className="relative">
                  {/* Document Icon */}
                  <div className="absolute -top-2 -right-2 size-14 rounded-lg bg-background border-2 border-border/50 flex items-center justify-center shadow-lg">
                    <FileQuestion className="size-7 text-muted-foreground" />
                  </div>
                  
                  {/* Vehicle Icon (SVG) */}
                  <svg
                    className="size-20 text-primary/60"
                    viewBox="0 0 64 64"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    {/* Simple motorcycle/vehicle silhouette */}
                    <path
                      d="M12 38C9.79086 38 8 39.7909 8 42C8 44.2091 9.79086 46 12 46C14.2091 46 16 44.2091 16 42C16 39.7909 14.2091 38 12 38Z"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M52 38C49.7909 38 48 39.7909 48 42C48 44.2091 49.7909 46 52 46C54.2091 46 56 44.2091 56 42C56 39.7909 54.2091 38 52 38Z"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M16 42H22M42 42H48"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                    <path
                      d="M22 42L26 28H38L42 42"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M28 24L30 20H34L36 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="space-y-4 mb-8">
            <h3 className="text-2xl md:text-3xl font-bold text-foreground">
              No Quotes Available
            </h3>
            <p className="text-base md:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
              {isFilteredView ? (
                <>
                  We couldn't find any <span className="font-semibold text-foreground">{planType}</span> insurance quotes for this vehicle at the moment.
                </>
              ) : (
                <>
                  We couldn't find any insurance quotes for this vehicle at the moment. This could be due to vehicle specifications or temporary unavailability.
                </>
              )}
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {onRetry && (
              <Button 
                onClick={onRetry}
                variant="default"
                size="lg"
                className="gap-2 shadow-md min-w-[140px]"
              >
                <RefreshCw className="size-4" />
                Try Again
              </Button>
            )}
            
            {onContactSupport && (
              <Button 
                onClick={onContactSupport}
                variant="outline"
                size="lg"
                className="gap-2 min-w-[140px]"
              >
                <Phone className="size-4" />
                Contact Support
              </Button>
            )}
          </div>

          {/* Additional Info */}
          {isFilteredView && (
            <div className="mt-8 pt-6 border-t border-border/50">
              <p className="text-sm text-muted-foreground">
                Try selecting a different plan type or refresh the page
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

