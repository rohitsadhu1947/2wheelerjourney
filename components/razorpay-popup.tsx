"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { CreditCard, Lock, Shield, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

declare global {
  interface Window {
    Razorpay: any
  }
}

type RazorpayPopupProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  amount: number
  planName: string
  customerName?: string
  customerEmail?: string
  customerPhone?: string
  onSuccess: (paymentData: {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
  }) => void
  onFailure?: (error: any) => void
}

export function RazorpayPopup({ 
  open, 
  onOpenChange, 
  amount, 
  planName,
  customerName = "",
  customerEmail = "",
  customerPhone = "",
  onSuccess,
  onFailure,
}: RazorpayPopupProps) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>("")
  const [razorpayLoaded, setRazorpayLoaded] = useState(false)

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.async = true
    script.onload = () => setRazorpayLoaded(true)
    script.onerror = () => setError('Failed to load Razorpay. Please check your internet connection.')
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [])

  const handlePayment = async () => {
    if (!razorpayLoaded) {
      setError('Razorpay is not loaded yet. Please wait...')
      return
    }

    setLoading(true)
    setError('')

    try {
      // Get Razorpay Key from environment
      const razorpayKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_live_0PzFa5CBdPdcxC'

      // Configure Razorpay options
      const options = {
        key: razorpayKey,
        amount: Math.round(amount * 100), // Amount in paise (₹1 = 100 paise)
        currency: 'INR',
        name: 'Insurance Policy',
        description: planName,
        image: '/placeholder-logo.png', // Your logo
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone,
        },
        theme: {
          color: '#3b82f6', // Primary color
        },
        modal: {
          ondismiss: () => {
            setLoading(false)
            onOpenChange(false)
          },
        },
        handler: function (response: any) {
          console.log('✅ Razorpay payment successful:', response)
          setLoading(false)
          onOpenChange(false)
          onSuccess({
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id || `ORDER_${Date.now()}`,
            razorpay_signature: response.razorpay_signature || '',
          })
        },
      }

      // Create Razorpay instance and open
      const razorpay = new window.Razorpay(options)
      
      razorpay.on('payment.failed', function (response: any) {
        console.error('❌ Razorpay payment failed:', response.error)
        setLoading(false)
        setError(response.error.description || 'Payment failed. Please try again.')
        if (onFailure) {
          onFailure(response.error)
        }
      })

      razorpay.open()
    } catch (err: any) {
      console.error('❌ Razorpay error:', err)
      setError(err.message || 'Failed to initiate payment. Please try again.')
      setLoading(false)
      if (onFailure) {
        onFailure(err)
      }
    }
  }

  // Auto-open Razorpay when dialog opens
  useEffect(() => {
    if (open && razorpayLoaded && !loading) {
      // Small delay to ensure dialog is rendered
      const timer = setTimeout(() => {
        handlePayment()
      }, 500)
      return () => clearTimeout(timer)
    }
  }, [open, razorpayLoaded])


  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent">
              <CreditCard className="size-5 text-white" />
            </div>
            <div>
              <DialogTitle className="text-xl">Razorpay Payment</DialogTitle>
              <p className="text-sm text-muted-foreground mt-1">Secure checkout</p>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4">
          {/* Amount Display */}
          <div className="rounded-xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Amount to pay</p>
                <p className="text-2xl font-bold text-primary">₹{amount.toLocaleString()}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Plan</p>
                <p className="text-sm font-semibold">{planName}</p>
              </div>
            </div>
          </div>

          {/* Trust Indicators */}
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Lock className="size-3" />
            <span>Secured by Razorpay • 256-bit SSL encryption</span>
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-xs">{error}</AlertDescription>
            </Alert>
          )}

          {/* Loading State */}
          {loading ? (
            <div className="py-8 text-center">
              <div className="inline-block animate-spin mb-3">
                <CreditCard className="size-8 text-primary" />
              </div>
              <p className="text-sm font-medium">Opening Razorpay checkout...</p>
              <p className="text-xs text-muted-foreground mt-1">Please wait</p>
            </div>
          ) : !razorpayLoaded ? (
            <div className="py-8 text-center">
              <div className="inline-block animate-pulse mb-3">
                <Shield className="size-8 text-primary" />
              </div>
              <p className="text-sm font-medium">Loading payment gateway...</p>
            </div>
          ) : (
            <>
          {/* Security Notice */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
            <Shield className="size-4 text-green-500 mt-0.5 flex-shrink-0" />
            <p className="text-xs text-green-700 dark:text-green-400">
                  Click "Pay Now" to proceed with secure Razorpay payment gateway.
            </p>
          </div>

              {/* Action Button */}
              <Button
                onClick={handlePayment}
                disabled={loading || !razorpayLoaded}
                className="w-full shadow-glow"
                size="lg"
              >
                <Lock className="size-4 mr-2" />
                Pay ₹{amount.toLocaleString()} Now
              </Button>

            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
                disabled={loading}
                className="w-full"
            >
              Cancel
            </Button>
                </>
              )}

          {/* Razorpay Branding */}
          <p className="text-center text-xs text-muted-foreground">
            Powered by <span className="font-semibold text-primary">Razorpay</span>
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}

