"use client"

import type React from "react"
import { useEffect, useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { BackgroundIllustration } from "@/components/background-illustration"
import { Shield, CheckCircle2, User, Car, FileText, ArrowRight, AlertCircle, ChevronDown, ChevronUp, CalendarIcon, Edit2, Save, X, Lock } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog"
import { RazorpayPopup } from "@/components/razorpay-popup"
import { DocumentUploadDialog } from "@/components/document-upload-dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Calendar } from "@/components/ui/calendar"
import { format } from "date-fns"
import { ADDONS } from "@/components/addons-panel"
import { DateOfBirthPicker } from "@/components/ui/specialized-date-pickers"
import { PolicyExpiryDatePicker } from "@/components/ui/policy-expiry-date-picker"
import { getInsurerFlow, shouldShowCustomerPopup } from "@/lib/constants/insurer-flows"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

// Insurer logo mapping - Using CloudFront CDN URLs
const INSURER_LOGOS: Record<string, string> = {
  "ICICI Lombard": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/15_ICIC_LOMBARD.png",
  "Digit Insurance": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/12_godigit.jpg",
  "HDFC ERGO": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/14_HDFC_ERGO.png",
  "Bajaj Allianz": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/16_Bajaj_Allianz.png",
  "Kotak General Insurance": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/30_kotakLife.png",
  "Tata AIG": "https://d31gd4xu0lbu1j.cloudfront.net/companyLogos/22_TATA_AIG.png",
}

type IDType = "pan" | "aadhaar" | "passport" | "voter-id"

type Customer = {
  fullName?: string
  dateOfBirth?: string
  gender?: "MALE" | "FEMALE" | "OTHER"
  idType?: IDType
  idNumber?: string
  email?: string
  phone?: string
  address1?: string
  address2?: string
  city?: string
  state?: string
  zip?: string
}

type Nominee = {
  fullName?: string
  relationship?: string
  dateOfBirth?: string
  phone?: string
}

type Vehicle = {
  regNumber: string
  make?: string
  model?: string
  variant?: string
  year?: string
  engineNumber?: string
  chassisNumber?: string
}

type PreviousPolicyType = "comprehensive" | "third-party"

type PolicyDetails = {
  insurer?: string
  expiryDate?: string
  policyNumber?: string
}

type CheckoutPayload = {
  plan: any
  addons: string[]
  vehicle: Vehicle | null
  customer?: Customer
  previousPolicy?: {
    policyType?: PreviousPolicyType
    odPolicy?: PolicyDetails
    tpPolicy?: PolicyDetails
  }
  ts: number
}

export default function ProposalPage() {
  const router = useRouter()
  const [data, setData] = useState<CheckoutPayload | null>(null)
  const [customer, setCustomer] = useState<Customer>({})
  const [nominee, setNominee] = useState<Nominee>({})
  const [vehicle, setVehicle] = useState<Vehicle>({
    regNumber: "",
    make: "",
    model: "",
    variant: "",
    year: "",
    engineNumber: "",
    chassisNumber: "",
  })
  const [policyType, setPolicyType] = useState<PreviousPolicyType>("comprehensive")
  const [odPolicy, setOdPolicy] = useState<PolicyDetails>({})
  const [tpPolicy, setTpPolicy] = useState<PolicyDetails>({})
  const [showAddons, setShowAddons] = useState(false)
  const [step, setStep] = useState<"basic" | "complete">("basic")
  const [isLoadingCustomer, setIsLoadingCustomer] = useState(false)
  const [showRazorpay, setShowRazorpay] = useState(false)
  const [isEditingVehicle, setIsEditingVehicle] = useState(false)
  const [showDocumentUpload, setShowDocumentUpload] = useState(false)
  const [isSubmittingProposal, setIsSubmittingProposal] = useState(false)
  const [proposalSubmitted, setProposalSubmitted] = useState(false)
  const [paymentTransactionId, setPaymentTransactionId] = useState<string>("")
  const [insurerCode, setInsurerCode] = useState<string>("")

  useEffect(() => {
    try {
      const raw = localStorage.getItem("selectedCheckout")
      const vehicleRaw = localStorage.getItem("vehicle.selected")
      
      if (raw) {
        const parsed: CheckoutPayload = JSON.parse(raw)
        let vehicleData: any = null
        
        // Try to get vehicle data from vehicle.selected localStorage
        if (vehicleRaw) {
          vehicleData = JSON.parse(vehicleRaw)
          console.log('📋 Vehicle data loaded:', vehicleData)
        }
        
        // Get insurer code from plan
        const planInsurerCode = parsed.plan?.insurerCode || ""
        setInsurerCode(planInsurerCode)
        
        // Check insurer flow configuration
        const insurerFlow = getInsurerFlow(planInsurerCode)
        const showPopup = shouldShowCustomerPopup(planInsurerCode)
        
        console.log('🏢 Insurer Flow:', {
          insurerCode: planInsurerCode,
          flowType: insurerFlow?.flowType,
          showCustomerPopupFirst: showPopup,
        })
        
        // Set initial step based on insurer flow
        if (showPopup) {
          // ICICI flow - show popup first
          setStep("basic")
        } else {
          // Digit flow - skip popup, show form directly
          setStep("complete")
        }
        
        // Pre-fill customer name from vehicle data if available
        // Try multiple paths to get owner/customer name:
        // 1. From vehicleData.owner (direct field)
        // 2. From vehicleData.customerDetails.fullName (nested in API response)
        // 3. From vehicleData._rawData.owner
        // 4. From vehicleData._rawData.customerDetails.fullName
        // 5. From vehicleData.apiResponse._rawData.data.customerDetails.fullName
        const ownerName = vehicleData?.owner || 
                         vehicleData?.customerDetails?.fullName ||
                         vehicleData?._rawData?.owner ||
                         vehicleData?._rawData?.customerDetails?.fullName ||
                         vehicleData?.apiResponse?._rawData?.data?.customerDetails?.fullName ||
                         ""
        
        console.log('👤 Loading customer name from vehicle data:', {
          hasVehicleData: !!vehicleData,
          owner: vehicleData?.owner,
          customerDetailsFullName: vehicleData?.customerDetails?.fullName,
          _rawDataOwner: vehicleData?._rawData?.owner,
          _rawDataCustomerName: vehicleData?._rawData?.customerDetails?.fullName,
          apiResponseCustomerName: vehicleData?.apiResponse?._rawData?.data?.customerDetails?.fullName,
          finalOwnerName: ownerName,
        })
        
        const initialCustomer: Customer = {
          fullName: ownerName,
          // Leave other fields empty for API integration
        }
        
        // Extract previous policy details from vehicle data
        let initialOdPolicy: PolicyDetails = {}
        let initialTpPolicy: PolicyDetails = {}
        let initialPolicyType: PreviousPolicyType = "comprehensive"
        
        // Try different paths to find previous policy data
        // Path 1: Direct from vehicle.api.{regNumber} format
        // Path 2: From vehicleData.apiResponse._rawData.data (vehicle.selected format)
        // Path 3: From vehicleData._rawData.previousPolicyDetails
        // Path 4: From vehicleData.rawData.previousPolicyDetails  
        // Path 5: From vehicleData.previousPolicyDetails
        const prevPolicyData = vehicleData?.apiResponse?._rawData?.data?.previousPolicyDetails ||
                              vehicleData?._rawData?.data?.previousPolicyDetails ||
                              vehicleData?.apiResponse?.results?.[0]?._rawData?.data?.previousPolicyDetails ||
                              vehicleData?._rawData?.previousPolicyDetails || 
                              vehicleData?.rawData?.previousPolicyDetails ||
                              vehicleData?.previousPolicyDetails
        
        console.log('🔍 Looking for previous policy data:', {
          hasVehicleData: !!vehicleData,
          hasApiResponse: !!vehicleData?.apiResponse,
          has_rawData_in_apiResponse: !!vehicleData?.apiResponse?._rawData,
          hasData_in_rawData: !!vehicleData?.apiResponse?._rawData?.data,
          hasPreviousPolicyInData: !!vehicleData?.apiResponse?._rawData?.data?.previousPolicyDetails,
          has_rawData: !!vehicleData?._rawData,
          hasRawData: !!vehicleData?.rawData,
          hasPreviousPolicy: !!vehicleData?.previousPolicyDetails,
          prevPolicyData: prevPolicyData,
        })
        
        if (prevPolicyData) {
          const prevPolicy = prevPolicyData
          
          console.log('✅ Found previous policy data:', prevPolicy)
          
          // Map insurer code to name (expanded list)
          const insurerCodeMap: Record<string, string> = {
            "ICICI_DIGITAL": "ICICI Lombard",
            "ICICI_LOMBARD": "ICICI Lombard",
            "DIGIT": "Digit Insurance",
            "HDFC_ERGO": "HDFC ERGO",
            "BAJAJ": "Bajaj Allianz",
            "BAJAJ_ALLIANZ": "Bajaj Allianz",
            "KOTAK": "Kotak General Insurance",
            "TATA_AIG": "Tata AIG",
            "RELIANCE": "Reliance General Insurance",
            "RELIANCE_GENERAL": "Reliance General Insurance",
            "ORIENTAL": "Oriental Insurance",
            "NATIONAL": "National Insurance",
            "UNITED_INDIA": "United India Insurance",
            "NEW_INDIA": "New India Assurance",
            "ROYAL_SUNDARAM": "Royal Sundaram",
            "FUTURE_GENERALI": "Future Generali",
            "UNIVERSAL_SOMPO": "Universal Sompo",
            "SHRIRAM": "Shriram General Insurance",
            "LIBERTY": "Liberty General Insurance",
            "MAGMA_HDI": "Magma HDI",
            "IFFCO_TOKIO": "IFFCO Tokio",
            "CHOLAMANDALAM": "Cholamandalam MS",
            "SBI": "SBI General Insurance",
          }
          
          const insurerName = insurerCodeMap[prevPolicy.insurerCode || prevPolicy.prevInsurerCode] || 
                             prevPolicy.insurerCode || 
                             prevPolicy.prevInsurerCode || ""
          const policyNumber = prevPolicy.policyNumber || ""
          
          // Determine policy type from recommendedPlanType or planType
          const recommendedPlanType = prevPolicy.recommendedPlanType?.internalName || prevPolicy.planType || ""
          
          if (recommendedPlanType === "1TP" || recommendedPlanType.includes("TP")) {
            initialPolicyType = "third-party"
          } else if (recommendedPlanType === "1OD+1TP" || recommendedPlanType.includes("1OD")) {
            initialPolicyType = "comprehensive"
          }
          
          // Format dates from DD-MM-YYYY or DD/MM/YYYY to YYYY-MM-DD for input[type="date"]
          const formatDateForInput = (dateStr: string) => {
            if (!dateStr) return ""
            try {
              // Try DD-MM-YYYY or DD/MM/YYYY format
              const parts = dateStr.split(/[-\/]/)
              if (parts.length === 3) {
                const [day, month, year] = parts
                return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`
              }
              return dateStr
            } catch {
              return dateStr
            }
          }
          
          // Use validTill as fallback for both OD and TP expiry dates
          const odExpiryDate = formatDateForInput(
            prevPolicy.odExpiryDate || prevPolicy.validTill || ""
          )
          const tpExpiryDate = formatDateForInput(
            prevPolicy.tpExpiryDate || prevPolicy.validTill || ""
          )
          
          // For OD policy details
          initialOdPolicy = {
            insurer: insurerName,
            expiryDate: odExpiryDate,
            policyNumber: policyNumber,
          }
          
          // For TP policy details
          // Check if there's separate TP insurer/policy
          const tpInsurerCode = prevPolicy.currentTPInsurerCode || prevPolicy.insurerCode
          const tpInsurerName = insurerCodeMap[tpInsurerCode] || tpInsurerCode || insurerName
          const tpPolicyNumber = prevPolicy.currentTPPolicyNumber || policyNumber
          
          initialTpPolicy = {
            insurer: tpInsurerName,
            expiryDate: tpExpiryDate,
            policyNumber: tpPolicyNumber,
          }
          
          console.log('✅ Pre-filled Previous Policy Details:', {
            policyType: initialPolicyType,
            odPolicy: initialOdPolicy,
            tpPolicy: initialTpPolicy,
            recommendedPlanType: recommendedPlanType,
            suggestedNCB: prevPolicy.suggestedNoClaimBonus?.displayName,
          })
        } else {
          console.warn('⚠️ No previous policy data found in vehicle lookup')
        }
        
        setData(parsed)
        setCustomer({ ...initialCustomer, ...(parsed.customer || {}) })
        setVehicle(parsed.vehicle || { regNumber: "" })
        
        // Only use parsed.previousPolicy if it exists AND has data, otherwise use initial values
        const hasParsedPreviousPolicy = parsed.previousPolicy && 
          (parsed.previousPolicy.policyType || 
           parsed.previousPolicy.odPolicy?.insurer || 
           parsed.previousPolicy.tpPolicy?.insurer)
        
        if (hasParsedPreviousPolicy && parsed.previousPolicy) {
          console.log('📝 Using previous policy from selectedCheckout')
          setPolicyType(parsed.previousPolicy.policyType || initialPolicyType)
          setOdPolicy({ ...initialOdPolicy, ...(parsed.previousPolicy.odPolicy || {}) })
          setTpPolicy({ ...initialTpPolicy, ...(parsed.previousPolicy.tpPolicy || {}) })
        } else {
          console.log('📝 Using previous policy from vehicle lookup API')
          setPolicyType(initialPolicyType)
          setOdPolicy(initialOdPolicy)
          setTpPolicy(initialTpPolicy)
        }
      } else {
        router.push("/plans")
      }
    } catch (error) {
      console.error('❌ Error loading proposal data:', error)
      router.push("/plans")
    }
  }, [router])

  const price = useMemo(() => {
    const plan = (data as any)?.plan
    
    // Try to use calculatedPremium first (from API with dynamic coverages)
    if (plan?.calculatedPremium) {
      const calc = plan.calculatedPremium
      const ncb = Math.abs(plan.premiumBreakup?.noClaimBonus || 0)
      const ncbPercentage = plan.premiumBreakup?.ncbPercentage || 0
      const baseOD = plan.premiumBreakup?.basicODPremium || 0
      const baseTP = plan.premiumBreakup?.basicTPPremium || 0
      
      return {
        base: calc.basePremium || 0,
        baseOD: baseOD,
        baseTP: baseTP,
        addons: calc.coveragesTotal || 0,
        ncb: ncb,
        ncbPct: ncbPercentage,
        discount: 0,
        subtotal: calc.subtotal || 0,
        gst: calc.gst || 0,
        gstPct: 18,
        total: calc.total || plan.price || 0,
      }
    }
    
    // Try to use premiumBreakup (from API)
    if (plan?.premiumBreakup) {
      const pb = plan.premiumBreakup
      const baseOD = pb.basicODPremium || 0
      const baseTP = pb.basicTPPremium || 0
      const basePremium = baseOD + baseTP
      const ncb = Math.abs(pb.noClaimBonus || 0)
      const gst = pb.gst || 0
      const total = plan.price || 0
      
      // Calculate coverages total from coverages array
      const coveragesTotal = pb.coverages?.reduce((sum: number, c: any) => sum + (c.coverageAmount || 0), 0) || 0
      
      // Calculate subtotal (before GST)
      const subtotal = total - gst
      
      return {
        base: basePremium,
        baseOD: baseOD,
        baseTP: baseTP,
        addons: coveragesTotal,
        ncb: ncb,
        ncbPct: pb.ncbPercentage || 0,
        discount: 0,
        subtotal: subtotal,
        gst: gst,
        gstPct: 18,
        total: total,
      }
    }
    
    // Fallback: Try legacy breakdown field
    if (plan?.breakdown) {
      const { base = 0, addons = 0, ncb = 0, discount = 0, subtotal = 0, gst = 0, total = 0, ncbPct = 0, gstPct = 18 } = plan.breakdown
      return { base, baseOD: 0, baseTP: 0, addons, ncb, ncbPct, discount, subtotal, gst, gstPct, total }
    }
    
    // Last resort: Calculate from total price
    const total = Number(plan?.price || 0)
    const gst = Math.round(total * 0.1525) // GST is ~15.25% of total (18% of subtotal)
    const subtotal = total - gst
    
    return { 
      base: subtotal, 
      baseOD: 0,
      baseTP: 0,
      addons: 0, 
      ncb: 0, 
      ncbPct: 0,
      discount: 0, 
      subtotal: subtotal, 
      gst: gst, 
      gstPct: 18,
      total: total 
    }
  }, [data])

  const hasPersonalAccident = useMemo(() => {
    return data?.addons?.includes("pa-cover") || false
  }, [data])

  function validateIDNumber(idType: IDType | undefined, idNumber: string): boolean {
    if (!idType || !idNumber) return false
    
    switch (idType) {
      case "pan":
        // PAN: 5 letters, 4 digits, 1 letter (e.g., ABCDE1234F)
        return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(idNumber)
      case "aadhaar":
        // Aadhaar: 12 digits
        return /^[0-9]{12}$/.test(idNumber.replace(/\s/g, ""))
      case "passport":
        // Passport: 1 letter followed by 7 digits (e.g., A1234567)
        return /^[A-Z]{1}[0-9]{7}$/.test(idNumber)
      case "voter-id":
        // Voter ID: 3 letters followed by 7 digits (e.g., ABC1234567)
        return /^[A-Z]{3}[0-9]{7}$/.test(idNumber)
      default:
        return false
    }
  }

  async function fetchCustomerDetails() {
    const { fullName, dateOfBirth, gender, idType, idNumber } = customer
    
    // Validate required fields
    if (!fullName || !dateOfBirth || !idType || !idNumber || !gender) {
      alert("Please fill all required fields")
      return
    }

    if (!validateIDNumber(idType, idNumber)) {
      alert("Invalid ID number format")
      return
    }

    // Get plan and lead details from localStorage
    const planData = data?.plan
    if (!planData) {
      alert("Plan information not found. Please go back to plans page.")
      return
    }

    // Get clientLeadId from localStorage (stored from lead creation API)
    let clientLeadId = null
    try {
      const leadDataStr = localStorage.getItem('lead.data')
      if (leadDataStr) {
        const leadData = JSON.parse(leadDataStr)
        clientLeadId = leadData.clientLeadId
      }
    } catch (e) {
      console.error('Failed to get lead data:', e)
    }

    // Get quoteId from the quote response (stored in localStorage)
    let quoteId = null
    try {
      const quotesStorageStr = localStorage.getItem('quotes.ids')
      if (quotesStorageStr) {
        const quotesStorage = JSON.parse(quotesStorageStr)
        // Get the quoteId based on plan type
        const planType = planData.planType
        if (planType === 'comprehensive') {
          quoteId = quotesStorage.comprehensive
        } else if (planType === 'own-damage') {
          quoteId = quotesStorage.ownDamage
        } else if (planType === 'third-party') {
          quoteId = quotesStorage.thirdParty
        }
      }
    } catch (e) {
      console.error('Failed to get quote IDs:', e)
    }

    // Validate we have all required IDs
    if (!clientLeadId) {
      alert("Lead information not found. Please try again from the vehicle page.")
      return
    }

    if (!quoteId) {
      alert("Quote information not found. Please try again from the plans page.")
      return
    }

    if (!planData.quotePlanId) {
      alert("Plan ID not found. Please select a plan again.")
      return
    }

    if (!planData.insurerCode) {
      alert("Insurer information not found. Please select a plan again.")
      return
    }

    console.log('📋 CKYC Request IDs:', {
      clientLeadId,
      quoteId,
      quotePlanId: planData.quotePlanId,
      insurerCode: planData.insurerCode,
    })

    setIsLoadingCustomer(true)
    
    try {
      // Convert date to DD/MM/YYYY format for API
      const dobFormatted = dateOfBirth ? format(new Date(dateOfBirth), "dd/MM/yyyy") : ""
      
      // Map idType to API format
      const idTypeMap: Record<string, string> = {
        "pan": "PAN",
        "aadhaar": "AADHAAR",
        "passport": "PASSPORT",
        "voter-id": "VOTER_ID",
      }
      
      // Prepare CKYC API request
      const ckycPayload = {
        clientLeadId: clientLeadId,
        quoteId: quoteId,
        quotePlanId: planData.quotePlanId,
        insurerCode: planData.insurerCode,
        customerDetails: {
          fullName: fullName.trim(),
          dobOrDoi: dobFormatted,
          gender: gender,
          idType: idTypeMap[idType] || "PAN",
          idNumber: idNumber.trim(),
        },
      }
      
      console.log('🔐 Calling CKYC verification API...')
      
      // Call CKYC API
      const response = await fetch('/api/ckyc/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(ckycPayload),
      })
      
      const result = await response.json()
      
      if (!response.ok || !result.success) {
        throw new Error(result.message || 'CKYC verification failed')
      }
      
      console.log('✅ CKYC verification successful:', result)
      
      // Extract customer details from CKYC response
      const ckycDetails = result.customerCKYCDetails
      
      if (ckycDetails) {
        // Parse masked email and phone
        const email = ckycDetails.email?.replace(/\*/g, '') || ""
        const phone = ckycDetails.mobileNumber?.replace(/\*/g, '') || ""
        
        // Parse address - split by comma
        const addressParts = ckycDetails.address?.split(',') || []
        const address1 = addressParts[0]?.trim() || ""
        const address2 = addressParts.slice(1).join(', ').trim() || ""
        
        // Update customer with CKYC details
        setCustomer(prev => ({
          ...prev,
          fullName: ckycDetails.fullName || prev.fullName,
          dateOfBirth: prev.dateOfBirth, // Keep user-provided DOB
          gender: ckycDetails.gender || prev.gender,
          email: email || prev.email,
          phone: phone || prev.phone,
          address1: address1 || prev.address1,
          address2: address2 || prev.address2,
          // City, state, zip will be filled manually by user if not in CKYC
        }))
        
        // Store CKYC details for later use
        localStorage.setItem('customer.ckyc', JSON.stringify(result))
      }
      
      // Move to complete step
      setStep("complete")
      
    } catch (error: any) {
      console.error('❌ CKYC verification error:', error)
      setStep("complete")
      // alert(error.message || "Failed to verify customer details. Please try again.")
    } finally {
      setIsLoadingCustomer(false)
    }
  }

  function saveVehicleEdits() {
    if (!data) return
    const next: CheckoutPayload = {
      ...data,
      vehicle,
    }
    try {
      localStorage.setItem("selectedCheckout", JSON.stringify(next))
      setData(next)
      setIsEditingVehicle(false)
    } catch {
      alert("Failed to save vehicle details. Please try again.")
    }
  }

  function handleContinue() {
    if (!data) return

    const insurerFlow = getInsurerFlow(insurerCode)
    
    if (!insurerFlow) {
      alert("Unsupported insurer. Please contact support.")
      return
    }

    // Validate required fields
    if (!customer.fullName || !customer.dateOfBirth || !customer.idType || !customer.idNumber || !customer.email || !customer.phone) {
      alert("Please fill all required customer details")
      return
    }
    if (!vehicle.regNumber || !vehicle.make || !vehicle.model || !vehicle.year || !vehicle.engineNumber || !vehicle.chassisNumber) {
      alert("Please fill all required vehicle details")
      return
    }

    // Validate nominee if Personal Accident is selected
    if (hasPersonalAccident) {
      if (!nominee.fullName || !nominee.relationship || !nominee.dateOfBirth) {
        alert("Please fill all required nominee details")
        return
      }
    }

    const next: CheckoutPayload = {
      ...data,
      customer,
      vehicle,
      previousPolicy: { policyType, odPolicy, tpPolicy },
    }
    
    try {
      localStorage.setItem("selectedCheckout", JSON.stringify(next))
      setData(next)
      
      // Route based on insurer flow
      if (insurerFlow.flowType === 'ICICI_FLOW') {
        // ICICI: Show Razorpay → Pay → Submit Proposal
        setShowRazorpay(true)
      } else if (insurerFlow.flowType === 'DIGIT_FLOW') {
        // Digit: Submit Proposal → CKYC → (NSTP if needed) → Pay → Map Transaction
        handleDigitProposalSubmission()
      } else {
        alert("Unknown flow type. Please contact support.")
      }
    } catch (error) {
      alert("Failed to save data. Please try again.")
    }
  }

  // ICICI Flow: Payment Success → Submit Proposal with Transaction ID
  async function handleICICIPaymentSuccess(paymentData: {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
  }) {
    console.log('💳 ICICI Payment Success:', paymentData)
    setPaymentTransactionId(paymentData.razorpay_payment_id)
    
    // ✅ Show loader while submitting proposal
    setIsSubmittingProposal(true)
    setShowRazorpay(false) // Close payment popup
    
    try {
      // Submit proposal with payment transaction ID
      await submitProposal(paymentData.razorpay_payment_id)
      // Loader will be dismissed when navigating to policy page
    } catch (error: any) {
      console.error('❌ ICICI proposal submission failed:', error)
      toast.error(error.message || 'Failed to submit proposal. Please try again.')
      setIsSubmittingProposal(false)
    }
  }

  // Digit Flow: Submit Proposal First (without payment)
  async function handleDigitProposalSubmission() {
    setIsSubmittingProposal(true)
    
    try {
      const proposalResult = await submitProposal(null) // No payment ID yet for Digit
      
      // ✅ Check proposal API response status
      if (proposalResult?._rawData?.status === 'FAIL') {
        // Proposal API failed - stop flow and show error
        console.error('❌ Proposal API failed:', proposalResult._rawData)
        toast.error(proposalResult._rawData?.error?.message || 'Proposal submission failed. Please try again.')
        setIsSubmittingProposal(false)
        return
      }
      
      console.log('✅ Proposal submitted successfully, proceeding to CKYC...')
      setProposalSubmitted(true)
      
      // Now call CKYC STP
      await handleDigitCKYCVerification()
    } catch (error: any) {
      console.error('❌ Digit proposal submission failed:', error)
      toast.error(error.message || 'Failed to submit proposal. Please try again.')
      setIsSubmittingProposal(false)
    }
  }

  // Digit Flow: CKYC STP Verification
  async function handleDigitCKYCVerification() {
    if (!data?.plan) return

    const planData = data.plan
    
    // Get IDs from localStorage
    let clientLeadId, quoteId
    try {
      const leadDataStr = localStorage.getItem('lead.data')
      if (leadDataStr) {
        const leadData = JSON.parse(leadDataStr)
        clientLeadId = leadData.clientLeadId
      }
      
      const quotesStorageStr = localStorage.getItem('quotes.ids')
      if (quotesStorageStr) {
        const quotesStorage = JSON.parse(quotesStorageStr)
        const planType = planData.planType
        if (planType === 'comprehensive') {
          quoteId = quotesStorage.comprehensive
        } else if (planType === 'own-damage') {
          quoteId = quotesStorage.ownDamage
        } else if (planType === 'third-party') {
          quoteId = quotesStorage.thirdParty
        }
      }
    } catch (e) {
      console.error('Failed to get IDs:', e)
    }

    if (!clientLeadId || !quoteId) {
      toast.error('Missing lead or quote information. Please try again.')
      setIsSubmittingProposal(false)
      return
    }

    try {
      // Map idType to API format
      const idTypeMap: Record<string, string> = {
        "pan": "PAN",
        "aadhaar": "AADHAAR",
        "passport": "PASSPORT",
        "voter-id": "VOTER_ID",
      }

      const dobFormatted = customer.dateOfBirth ? format(new Date(customer.dateOfBirth), "dd/MM/yyyy") : ""

      const ckycPayload = {
        clientLeadId,
        quoteId,
        quotePlanId: planData.quotePlanId,
        insurerCode,
        customerDetails: {
          fullName: customer.fullName?.trim(),
          dobOrDoi: dobFormatted,
          gender: customer.gender,
          idType: idTypeMap[customer.idType || 'pan'] || "PAN",
          idNumber: customer.idNumber?.trim(),
        },
      }

      console.log('🔐 Calling CKYC STP verification...')

      const response = await fetch('/api/ckyc/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ckycPayload),
      })

      const result = await response.json()

      // ✅ Check CKYC API response status
      if (result?._rawData?.status === 'FAIL') {
        // CKYC API failed - stop flow and show error
        console.error('❌ CKYC API failed:', result._rawData)
        const errorMessage = result._rawData?.error?.message || 'CKYC verification failed. Please try again.'
        toast.error(errorMessage)
        setIsSubmittingProposal(false)
        return
      }

      // ✅ CKYC success - show document upload dialog
      if (!response.ok || !result.success) {
        // CKYC STP failed (but not error status) - show document upload dialog
        console.log('⚠️ CKYC STP failed, showing document upload...')
        setIsSubmittingProposal(false)
        setShowDocumentUpload(true)
        return
      }

      console.log('✅ CKYC STP successful, showing document upload dialog...')
      setIsSubmittingProposal(false)
      
      // ✅ CKYC successful - show NSTP document upload dialog (as per requirement)
      setShowDocumentUpload(true)
    } catch (error: any) {
      console.error('❌ CKYC verification error:', error)
      toast.error(error.message || 'CKYC verification failed. Please try again.')
      setIsSubmittingProposal(false)
    }
  }

  // Digit Flow: NSTP Document Upload
  async function handleDocumentUpload(documentData: {
    documentType: string
    base64FrontImage: string
    base64BackImage: string
  }) {
    if (!data?.plan) return

    const planData = data.plan
    
    // Get IDs from localStorage
    let clientLeadId, quoteId
    try {
      const leadDataStr = localStorage.getItem('lead.data')
      if (leadDataStr) {
        const leadData = JSON.parse(leadDataStr)
        clientLeadId = leadData.clientLeadId
      }
      
      const quotesStorageStr = localStorage.getItem('quotes.ids')
      if (quotesStorageStr) {
        const quotesStorage = JSON.parse(quotesStorageStr)
        const planType = planData.planType
        if (planType === 'comprehensive') {
          quoteId = quotesStorage.comprehensive
        } else if (planType === 'own-damage') {
          quoteId = quotesStorage.ownDamage
        } else if (planType === 'third-party') {
          quoteId = quotesStorage.thirdParty
        }
      }
    } catch (e) {
      console.error('Failed to get IDs:', e)
    }

    if (!clientLeadId || !quoteId) {
      alert('Missing lead or quote information. Please try again.')
      return
    }

    setIsSubmittingProposal(true)

    try {
      const dobFormatted = customer.dateOfBirth ? format(new Date(customer.dateOfBirth), "dd/MM/yyyy") : ""

      const nstpPayload = {
        insurerCode,
        clientLeadId,
        quoteId,
        quotePlanId: planData.quotePlanId,
        documentDetails: documentData,
        customerDetails: {
          fullName: customer.fullName,
          mobileNumber: customer.phone,
          dateOfBirth: dobFormatted,
          gender: customer.gender,
        },
      }

      console.log('📄 Calling NSTP CKYC with documents...')

      const response = await fetch('/api/ckyc/nstp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nstpPayload),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'NSTP CKYC verification failed')
      }

      console.log('✅ NSTP CKYC successful')
      setShowDocumentUpload(false)
      setIsSubmittingProposal(false)
      
      // Show Razorpay after successful NSTP
      setShowRazorpay(true)
    } catch (error: any) {
      console.error('❌ NSTP CKYC error:', error)
      alert(error.message || 'Document verification failed. Please try again.')
      setIsSubmittingProposal(false)
    }
  }

  // Digit Flow: Payment Success → Map Transaction
  async function handleDigitPaymentSuccess(paymentData: {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
  }) {
    console.log('💳 Digit Payment Success:', paymentData)
    setPaymentTransactionId(paymentData.razorpay_payment_id)
    
    // Map transaction to policy
    await mapTransactionToPolicy(paymentData.razorpay_payment_id)
  }

  // Submit Proposal API
  async function submitProposal(transactionId: string | null): Promise<any> {
    if (!data?.plan) return null

    const planData = data.plan
    
    // Get IDs
    let clientLeadId, quoteId
    try {
      const leadDataStr = localStorage.getItem('lead.data')
      if (leadDataStr) {
        const leadData = JSON.parse(leadDataStr)
        clientLeadId = leadData.clientLeadId
      }
      
      const quotesStorageStr = localStorage.getItem('quotes.ids')
      if (quotesStorageStr) {
        const quotesStorage = JSON.parse(quotesStorageStr)
        const planType = planData.planType
        if (planType === 'comprehensive') {
          quoteId = quotesStorage.comprehensive
        } else if (planType === 'own-damage') {
          quoteId = quotesStorage.ownDamage
        } else if (planType === 'third-party') {
          quoteId = quotesStorage.thirdParty
        }
      }
    } catch (e) {
      console.error('Failed to get IDs:', e)
    }

    if (!clientLeadId || !quoteId) {
      throw new Error('Missing lead or quote information')
    }

    // Get vehicle data for previous policy details
    let vehicleData: any = null
    let ncbPercentage = "0"
    try {
      const vehicleRaw = localStorage.getItem('vehicle.selected')
      if (vehicleRaw) {
        vehicleData = JSON.parse(vehicleRaw)
      }
      
      // Get NCB from localStorage (user selected on vehicle page)
      const ncbStr = localStorage.getItem('ncb.percentage')
      if (ncbStr) {
        ncbPercentage = ncbStr
      }
    } catch (e) {
      console.error('Failed to get vehicle data:', e)
    }

    // Format dates
    const dobFormatted = customer.dateOfBirth ? format(new Date(customer.dateOfBirth), "dd/MM/yyyy") : ""
    const regDateFormatted = vehicle.year ? `01/01/${vehicle.year}` : ""
    
    // Get selected coverages from plan
    const selectedCoverages: Array<{coverageCode: string, coverageValue: string}> = []
    
    // Get coverages from plan's premiumBreakup or applicableCoverages
    if (planData.applicableCoverages && Array.isArray(planData.applicableCoverages)) {
      planData.applicableCoverages.forEach((code: string) => {
        selectedCoverages.push({
          coverageCode: code,
          coverageValue: "true"
        })
      })
    }
    
    // Also check if plan has selectedCoverages
    if (planData.selectedCoverages && Array.isArray(planData.selectedCoverages)) {
      planData.selectedCoverages.forEach((code: string) => {
        // Avoid duplicates
        if (!selectedCoverages.find(c => c.coverageCode === code)) {
          selectedCoverages.push({
            coverageCode: code,
            coverageValue: "true"
          })
        }
      })
    }
    
    // Get coverages from premiumBreakup if available
    if (planData.premiumBreakup?.coverages && Array.isArray(planData.premiumBreakup.coverages)) {
      planData.premiumBreakup.coverages.forEach((coverage: any) => {
        if (coverage.coverageCode && !selectedCoverages.find(c => c.coverageCode === coverage.coverageCode)) {
          selectedCoverages.push({
            coverageCode: coverage.coverageCode,
            coverageValue: coverage.coverageValue || "true"
          })
        }
      })
    }
    
    console.log('📋 Selected Coverages:', selectedCoverages)
    
    // Map plan type
    const planTypeMap: Record<string, string> = {
      "comprehensive": "1OD+1TP",
      "own-damage": "1OD",
      "third-party": "1TP",
    }
    const mappedPlanType = planTypeMap[planData.planType] || "1OD+1TP"
    
    // Prepare proposal payload
    const proposalPayload: any = {
      insurerCode,
      clientLeadId,
      quoteId,
      quotePlanId: planData.quotePlanId,
      isDraft: false,
      vehicleDetails: {
        make: vehicle.make,
        model: vehicle.model,
        variant: vehicle.variant || "",
        rtoCode: vehicle.regNumber?.substring(0, 4) || "",
        registrationNo: vehicle.regNumber,
        engineNo: vehicle.engineNumber,
        chassisNo: vehicle.chassisNumber,
        vehicleType: "2W", // Can be made dynamic
        dateOfRegistration: regDateFormatted,
        manufactureDate: regDateFormatted,
      },
      customerDetails: {
        fullName: customer.fullName,
        gender: customer.gender,
        emailId: customer.email,
        mobileNumber: customer.phone,
        pincode: customer.zip,
        address1: customer.address1,
        address2: customer.address2 || customer.address1,
        dobOrDoi: dobFormatted,
        customerType: "INDIVIDUAL",
      },
      newInsuranceDetails: {
        idv: "minimumIdv",
        planType: mappedPlanType,
        coverages: selectedCoverages,
      },
      paymentDetails: {
        amountCollected: price.total,
      },
    }
    
    // Add previous policy details from vehicle API response
    if (vehicleData?._rawData?.previousPolicyDetails) {
      const prevPolicy = vehicleData._rawData.previousPolicyDetails
      
      // Format dates to DD/MM/YYYY
      const formatDateForAPI = (dateStr: string) => {
        if (!dateStr) return ""
        try {
          // Try to parse various formats
          const parts = dateStr.split(/[-\/]/)
          if (parts.length === 3) {
            // Check if it's already DD/MM/YYYY or DD-MM-YYYY
            if (parts[0].length <= 2) {
              return `${parts[0].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[2]}`
            }
            // If it's YYYY-MM-DD
            return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`
          }
          return dateStr
        } catch {
          return dateStr
        }
      }
      
      proposalPayload.previousPolicyDetails = {
        planType: prevPolicy.planType || mappedPlanType,
        validTill: formatDateForAPI(prevPolicy.validTill || prevPolicy.odExpiryDate || ""),
        policyNumber: prevPolicy.policyNumber || "",
        insurerCode: prevPolicy.insurerCode || prevPolicy.prevInsurerCode || "BAJAJ_ALLIANZ",
        noClaimBonus: ncbPercentage,
        odExpiryDate: formatDateForAPI(prevPolicy.odExpiryDate || prevPolicy.validTill || ""),
        tpExpiryDate: formatDateForAPI(prevPolicy.tpExpiryDate || prevPolicy.validTill || ""),
        hasFiledClaim: prevPolicy.hasFiledClaim || "false",
        prevInsurerCode: prevPolicy.prevInsurerCode || prevPolicy.insurerCode || "BAJAJ_ALLIANZ",
        coverages: prevPolicy.coverages || [],
      }
      
      console.log('📋 Previous Policy Details:', proposalPayload.previousPolicyDetails)
    }

    // Add transaction ID for ICICI (payment before proposal)
    if (transactionId) {
      proposalPayload.additionalData = {
        paymentTransactionId: transactionId,
      }
    }

    // Add nominee if applicable
    if (hasPersonalAccident && nominee.fullName) {
      const nomineeDobFormatted = nominee.dateOfBirth ? format(new Date(nominee.dateOfBirth), "dd/MM/yyyy") : ""
      proposalPayload.nomineeDetails = {
        nomineeFields: {
          nomineeName: nominee.fullName,
          nomineeDOB: nomineeDobFormatted,
          relationshipWithNominee: nominee.relationship,
        },
      }
    }

    console.log('📋 Submitting proposal...', proposalPayload)

    const response = await fetch('/api/motor/proposal', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(proposalPayload),
    })

    const result = await response.json()

    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Failed to submit proposal')
    }

    console.log('✅ Proposal submitted successfully')

    // Store policy details for download
    try {
      localStorage.setItem('policy.download', JSON.stringify({
        clientLeadId,
        quoteId,
        quotePlanId: planData.quotePlanId,
        insurerCode,
        timestamp: new Date().toISOString(),
      }))
    } catch (e) {
      console.error('Failed to store policy download details:', e)
    }

    // For ICICI, navigate to policy page after proposal submission
    if (insurerCode === 'ICICI_DIGITAL') {
      router.push('/policy')
    }
    
    // ✅ Return the result for DIGIT flow to check status
    return result
  }

  // Map Transaction to Policy (Digit only)
  async function mapTransactionToPolicy(transactionId: string) {
    if (!data?.plan) return

    const planData = data.plan
    
    // Get IDs
    let clientLeadId, quoteId
    try {
      const leadDataStr = localStorage.getItem('lead.data')
      if (leadDataStr) {
        const leadData = JSON.parse(leadDataStr)
        clientLeadId = leadData.clientLeadId
      }
      
      const quotesStorageStr = localStorage.getItem('quotes.ids')
      if (quotesStorageStr) {
        const quotesStorage = JSON.parse(quotesStorageStr)
        const planType = planData.planType
        if (planType === 'comprehensive') {
          quoteId = quotesStorage.comprehensive
        } else if (planType === 'own-damage') {
          quoteId = quotesStorage.ownDamage
        } else if (planType === 'third-party') {
          quoteId = quotesStorage.thirdParty
        }
      }
    } catch (e) {
      console.error('Failed to get IDs:', e)
    }

    if (!clientLeadId || !quoteId) {
      alert('Missing lead or quote information')
      return
    }

    try {
      const paymentDate = format(new Date(), "dd/MM/yyyy")
      
      const mapPayload = {
        insurerCode,
        clientLeadId,
        quoteId,
        quotePlanId: planData.quotePlanId,
        paymentDetails: {
          amountCollected: price.total,
        },
        additionalData: {
          paymentDate,
          instrumentNumber: transactionId,
          paymentTransactionId: transactionId,
        },
      }

      console.log('💳 Mapping transaction to policy...')

      const response = await fetch('/api/motor/mapTransaction', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mapPayload),
      })

      const result = await response.json()

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to map transaction')
      }

      console.log('✅ Transaction mapped successfully')

      // ✅ Navigate to policy page after successful payment
      router.push('/policy')
    } catch (error: any) {
      console.error('❌ Map transaction error:', error)
      toast.error(error.message || 'Failed to complete payment mapping. Please contact support.')
    }
  }

  // Unified payment success handler
  function handlePaymentSuccess(paymentData: {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
  }) {
    // Store payment data with vehicle registration number as key
    const vehicleRegNumber = vehicle.regNumber || 'unknown'
    const amount = data?.plan?.price || 0
    
    const paymentDataToStore = {
      razorpay_payment_id: paymentData.razorpay_payment_id,
      razorpay_order_id: paymentData.razorpay_order_id,
      razorpay_signature: paymentData.razorpay_signature,
      amount: amount,
      transactionDateTime: new Date().toISOString(),
      vehicleRegNumber: vehicleRegNumber,
    }
    
    try {
      localStorage.setItem(`paymentData.${vehicleRegNumber}`, JSON.stringify(paymentDataToStore))
      console.log('✅ Payment data stored in localStorage:', paymentDataToStore)
    } catch (error) {
      console.error('❌ Failed to store payment data:', error)
    }
    
    const insurerFlow = getInsurerFlow(insurerCode)
    
    if (insurerFlow?.flowType === 'ICICI_FLOW') {
      handleICICIPaymentSuccess(paymentData)
    } else if (insurerFlow?.flowType === 'DIGIT_FLOW') {
      handleDigitPaymentSuccess(paymentData)
    }
  }

  if (!data) {
    return (
      <main className="container mx-auto max-w-7xl p-4">
        <div className="flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="inline-block p-4 rounded-full bg-primary/10 mb-4">
              <Shield className="size-8 text-primary animate-pulse" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Loading Proposal Form</h1>
            <p className="text-muted-foreground">Please wait...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-background to-muted/20">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-20 pointer-events-none" />
      
      {/* Background Illustrations */}
      <BackgroundIllustration variant="payment" />
      
      {/* Header */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-background/95 border-b shadow-sm">
        <div className="container mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent shadow-md">
              <Shield className="size-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-lg">Insurance Proposal</div>
              <div className="text-xs text-muted-foreground">Complete your details to proceed</div>
            </div>
          </div>
          <Button variant="outline" onClick={() => router.back()} className="gap-2" size="sm">
            ← Back to Plans
          </Button>
        </div>
      </div>

      <div className="container mx-auto max-w-7xl px-4 py-6">
        {/* Page Header */}
        <header className="mb-6 animate-fade-in">
          <h1 className="text-3xl md:text-4xl font-bold mb-2">
            Complete Your <span className="gradient-text">Proposal</span>
          </h1>
          <p className="text-muted-foreground">Please provide accurate details for your insurance policy</p>
        </header>

        {/* Basic Customer Details Dialog */}
        <Dialog open={step === "basic"} onOpenChange={() => {}}>
          <DialogContent 
            className="sm:max-w-[460px] border-border/50" 
            onInteractOutside={(e) => e.preventDefault()}
          >
            <DialogHeader>
              <div className="flex items-center gap-3 mb-1">
                <div className="p-2.5 rounded-lg bg-gradient-to-br from-primary to-accent">
                  <User className="size-5 text-white" />
                </div>
                <div className="text-left">
                  <DialogTitle className="text-lg">Customer Verification</DialogTitle>
                  <DialogDescription className="text-xs mt-0.5">
                    Provide your basic details to continue
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <div className="grid gap-3.5 mt-2">
              <Field label="Full Name" required>
                <Input
                  placeholder="Enter full name"
                  value={customer.fullName || ""}
                  onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                />
              </Field>
              
              <Field label="Date of Birth" required>
                <DateOfBirthPicker
                  value={customer.dateOfBirth}
                  onChange={(date) => setCustomer({ ...customer, dateOfBirth: date })}
                  placeholder="DD/MM/YYYY"
                />
              </Field>
              
              <Field label="Gender" required>
                <Select
                  value={customer.gender || ""}
                  onValueChange={(value) => setCustomer({ ...customer, gender: value as "MALE" | "FEMALE" | "OTHER" })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select Gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="MALE">Male</SelectItem>
                    <SelectItem value="FEMALE">Female</SelectItem>
                    <SelectItem value="OTHER">Other</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              
              <Field label="ID Type" required>
                <Select
                  value={customer.idType || ""}
                  onValueChange={(value) => setCustomer({ ...customer, idType: value as IDType, idNumber: "" })}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select ID Type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pan">PAN Number</SelectItem>
                    <SelectItem value="aadhaar">Aadhaar Number</SelectItem>
                    <SelectItem value="passport">Passport</SelectItem>
                    <SelectItem value="voter-id">Voter ID</SelectItem>
                  </SelectContent>
                </Select>
              </Field>
              
              <Field label="ID Number" required>
                <Input
                  placeholder={
                    customer.idType === "pan" ? "ABCDE1234F" :
                    customer.idType === "aadhaar" ? "1234 5678 9012" :
                    customer.idType === "passport" ? "A1234567" :
                    customer.idType === "voter-id" ? "ABC1234567" :
                    "Select ID Type first"
                  }
                  value={customer.idNumber || ""}
                  onChange={(e) => setCustomer({ ...customer, idNumber: e.target.value.toUpperCase() })}
                  disabled={!customer.idType}
                />
              </Field>
            </div>

            <div className="flex gap-2.5 mt-4">
              <Button
                variant="outline"
                onClick={() => router.back()}
                className="flex-1"
                disabled={isLoadingCustomer}
              >
                Cancel
              </Button>
              <Button
                onClick={fetchCustomerDetails}
                disabled={isLoadingCustomer}
                className="flex-1"
              >
                {isLoadingCustomer ? "Fetching..." : "Continue"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Main Grid Layout - Only show after basic details are fetched */}
        {step === "complete" && (
        <>
        <div className="grid lg:grid-cols-3 gap-6 animate-slide-up">
          {/* LEFT COLUMN - Forms */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* CUSTOMER DETAILS */}
            <section className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 rounded-xl bg-purple-500/10">
                  <User className="size-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Customer Details</h2>
                  <p className="text-xs text-muted-foreground">Primary policy holder information</p>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <Field label="Full Name" required>
                  {shouldShowCustomerPopup(insurerCode) ? (
                    <Input value={customer.fullName || ""} disabled />
                  ) : (
                    <Input 
                      value={customer.fullName || ""} 
                      onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                      placeholder="Enter full name"
                    />
                  )}
                </Field>
                <Field label="Date of Birth" required>
                  {shouldShowCustomerPopup(insurerCode) ? (
                    <Input type="date" value={customer.dateOfBirth || ""} disabled />
                  ) : (
                    <DateOfBirthPicker
                      value={customer.dateOfBirth || ""}
                      onChange={(date) => setCustomer({ ...customer, dateOfBirth: date })}
                      placeholder="DD/MM/YYYY"
                    />
                  )}
                </Field>
                <Field label="ID Type" required>
                  {shouldShowCustomerPopup(insurerCode) ? (
                    <Input value={customer.idType?.toUpperCase().replace("-", " ") || ""} disabled />
                  ) : (
                    <Select 
                      value={customer.idType || ""} 
                      onValueChange={(value: IDType) => setCustomer({ ...customer, idType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select ID type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pan">PAN</SelectItem>
                        <SelectItem value="aadhaar">Aadhaar</SelectItem>
                        <SelectItem value="passport">Passport</SelectItem>
                        <SelectItem value="voter-id">Voter ID</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                </Field>
                <Field label="ID Number" required>
                  {shouldShowCustomerPopup(insurerCode) ? (
                    <Input value={customer.idNumber || ""} disabled />
                  ) : (
                    <Input 
                      value={customer.idNumber || ""} 
                      onChange={(e) => setCustomer({ ...customer, idNumber: e.target.value.toUpperCase() })}
                      placeholder="Enter ID number"
                    />
                  )}
                </Field>
                <Field label="Email" required>
                  <Input
                    type="email"
                    placeholder="your@email.com"
                    value={customer.email || ""}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                  />
                </Field>
                <Field label="Phone" required>
                  <Input
                    placeholder="+91 XXXXX XXXXX"
                    value={customer.phone || ""}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                  />
                </Field>
                <Field label="Address Line 1" required className="md:col-span-2">
                  <Input
                    placeholder="House/Flat No, Building Name"
                    value={customer.address1 || ""}
                    onChange={(e) => setCustomer({ ...customer, address1: e.target.value })}
                  />
                </Field>
                <Field label="Address Line 2" className="md:col-span-2">
                  <Input
                    placeholder="Street, Locality (Optional)"
                    value={customer.address2 || ""}
                    onChange={(e) => setCustomer({ ...customer, address2: e.target.value })}
                  />
                </Field>
                <Field label="City" required>
                  <Input
                    placeholder="City"
                    value={customer.city || ""}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                  />
                </Field>
                <Field label="State" required>
                  <Input
                    placeholder="State"
                    value={customer.state || ""}
                    onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                  />
                </Field>
                <Field label="PIN Code" required>
                  <Input
                    placeholder="560001"
                    value={customer.zip || ""}
                    onChange={(e) => setCustomer({ ...customer, zip: e.target.value })}
                    maxLength={6}
                  />
                </Field>
              </div>
            </section>

            {/* VEHICLE DETAILS */}
            <section className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-6 shadow-lg">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-blue-500/10">
                    <Car className="size-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Vehicle Details</h2>
                    <p className="text-xs text-muted-foreground">Registered vehicle information</p>
                  </div>
                </div>
                {!isEditingVehicle ? (
                  <Button variant="outline" size="sm" onClick={() => setIsEditingVehicle(true)} className="gap-2">
                    <Edit2 className="size-3.5" />
                    Edit
                  </Button>
                ) : (
                  <div className="flex items-center gap-2">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={saveVehicleEdits}
                      className="gap-1.5"
                    >
                      <Save className="size-3.5" />
                      Save
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => {
                      if (data.vehicle) {
                        setVehicle(data.vehicle)
                      }
                      setIsEditingVehicle(false)
                    }}>
                      <X className="size-4" />
                    </Button>
                  </div>
                )}
              </div>

              {!isEditingVehicle ? (
                <>
                  <div className="grid md:grid-cols-3 gap-4">
                    <InfoField label="Registration" value={vehicle.regNumber} primary className="md:col-span-3" />
                    <InfoField label="Make" value={vehicle.make} />
                    <InfoField label="Model" value={vehicle.model} />
                    <InfoField label="Year" value={vehicle.year} />
                    <InfoField label="Variant" value={vehicle.variant} className="md:col-span-3" />
                    <InfoField label="Engine Number" value={vehicle.engineNumber} />
                    <InfoField label="Chassis Number" value={vehicle.chassisNumber} className="md:col-span-2" />
                  </div>
                  <p className="mt-4 text-xs text-muted-foreground flex items-center gap-2">
                    <Lock className="size-3" />
                    Vehicle details are verified from RTO records
                  </p>
                </>
              ) : (
                <div className="grid md:grid-cols-3 gap-4">
                  <Field label="Registration Number" required className="md:col-span-3">
                    <Input
                      placeholder="KA01AB1234"
                      value={vehicle.regNumber || ""}
                      onChange={(e) => setVehicle({ ...vehicle, regNumber: e.target.value.toUpperCase() })}
                    />
                  </Field>
                  <Field label="Make" required>
                    <Input
                      placeholder="Honda"
                      value={vehicle.make || ""}
                      onChange={(e) => setVehicle({ ...vehicle, make: e.target.value })}
                    />
                  </Field>
                  <Field label="Model" required>
                    <Input
                      placeholder="City"
                      value={vehicle.model || ""}
                      onChange={(e) => setVehicle({ ...vehicle, model: e.target.value })}
                    />
                  </Field>
                  <Field label="Year" required>
                    <Input
                      placeholder="2019"
                      value={vehicle.year || ""}
                      onChange={(e) => setVehicle({ ...vehicle, year: e.target.value })}
                      maxLength={4}
                    />
                  </Field>
                  <Field label="Variant" className="md:col-span-3">
                    <Input
                      placeholder="VX CVT"
                      value={vehicle.variant || ""}
                      onChange={(e) => setVehicle({ ...vehicle, variant: e.target.value })}
                    />
                  </Field>
                  <Field label="Engine Number" required>
                    <Input
                      placeholder="HN45678912"
                      value={vehicle.engineNumber || ""}
                      onChange={(e) => setVehicle({ ...vehicle, engineNumber: e.target.value.toUpperCase() })}
                    />
                  </Field>
                  <Field label="Chassis Number" required className="md:col-span-2">
                    <Input
                      placeholder="MA3EW51S08C123456"
                      value={vehicle.chassisNumber || ""}
                      onChange={(e) => setVehicle({ ...vehicle, chassisNumber: e.target.value.toUpperCase() })}
                    />
                  </Field>
                </div>
              )}
            </section>

            {/* PREVIOUS POLICY */}
            <section className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-5">
                <div className="p-2 rounded-xl bg-purple-500/10">
                  <FileText className="size-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-bold">Previous Policy</h2>
                  <p className="text-xs text-muted-foreground">Existing insurance details</p>
                </div>
              </div>

              <div className="mb-6">
                <Label className="text-sm font-medium mb-3 block">Policy Type</Label>
                <RadioGroup value={policyType} onValueChange={(value) => setPolicyType(value as PreviousPolicyType)}>
                  <div className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="comprehensive" id="comprehensive" />
                      <Label htmlFor="comprehensive" className="font-normal cursor-pointer">Comprehensive</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="third-party" id="third-party" />
                      <Label htmlFor="third-party" className="font-normal cursor-pointer">Third-Party</Label>
                    </div>
                  </div>
                </RadioGroup>
              </div>
              
              {policyType === "comprehensive" && (
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <div className="text-sm font-semibold text-primary mb-2">Own Damage (OD)</div>
                    <Field label="Previous Insurer">
                      <Input
                        value={odPolicy.insurer || ""}
                        onChange={(e) => setOdPolicy({ ...odPolicy, insurer: e.target.value })}
                      />
                    </Field>
                    <Field label="Expiry Date">
                      <PolicyExpiryDatePicker
                        value={odPolicy.expiryDate || ""}
                        onChange={(date) => setOdPolicy({ ...odPolicy, expiryDate: date })}
                        registrationDate={vehicle.year ? `${vehicle.year}-01-01` : undefined}
                        placeholder="DD/MM/YYYY"
                      />
                    </Field>
                    <Field label="Policy Number">
                      <Input
                        value={odPolicy.policyNumber || ""}
                        onChange={(e) => setOdPolicy({ ...odPolicy, policyNumber: e.target.value })}
                      />
                    </Field>
                  </div>
                  <div className="space-y-3">
                    <div className="text-sm font-semibold text-primary mb-2">Third-Party (TP)</div>
                    <Field label="Previous Insurer">
                      <Input
                        value={tpPolicy.insurer || ""}
                        onChange={(e) => setTpPolicy({ ...tpPolicy, insurer: e.target.value })}
                      />
                    </Field>
                    <Field label="Expiry Date">
                      <PolicyExpiryDatePicker
                        value={tpPolicy.expiryDate || ""}
                        onChange={(date) => setTpPolicy({ ...tpPolicy, expiryDate: date })}
                        registrationDate={vehicle.year ? `${vehicle.year}-01-01` : undefined}
                        placeholder="DD/MM/YYYY"
                      />
                    </Field>
                    <Field label="Policy Number">
                      <Input
                        value={tpPolicy.policyNumber || ""}
                        onChange={(e) => setTpPolicy({ ...tpPolicy, policyNumber: e.target.value })}
                      />
                    </Field>
                  </div>
                </div>
              )}
              
              {policyType === "third-party" && (
                <div className="space-y-3">
                  <Field label="Previous Insurer">
                    <Input
                      value={tpPolicy.insurer || ""}
                      onChange={(e) => setTpPolicy({ ...tpPolicy, insurer: e.target.value })}
                    />
                  </Field>
                  <Field label="Expiry Date">
                    <PolicyExpiryDatePicker
                      value={tpPolicy.expiryDate || ""}
                      onChange={(date) => setTpPolicy({ ...tpPolicy, expiryDate: date })}
                      registrationDate={vehicle.year ? `${vehicle.year}-01-01` : undefined}
                      placeholder="DD/MM/YYYY"
                    />
                  </Field>
                  <Field label="Policy Number">
                    <Input
                      value={tpPolicy.policyNumber || ""}
                      onChange={(e) => setTpPolicy({ ...tpPolicy, policyNumber: e.target.value })}
                    />
                  </Field>
                </div>
              )}
            </section>

            {/* NOMINEE DETAILS - Only if Personal Accident is selected */}
            {hasPersonalAccident && (
              <section className="rounded-2xl border border-border/50 bg-card backdrop-blur-sm p-6 shadow-lg">
                <div className="flex items-center gap-3 mb-5">
                  <div className="p-2 rounded-xl bg-green-500/10">
                    <User className="size-5 text-green-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Nominee Details</h2>
                    <p className="text-xs text-muted-foreground">Required for Personal Accident Cover</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <Field label="Nominee Full Name" required>
                    <Input
                      placeholder="Enter nominee name"
                      value={nominee.fullName || ""}
                      onChange={(e) => setNominee({ ...nominee, fullName: e.target.value })}
                    />
                  </Field>
                  <Field label="Relationship" required>
                    <select
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                      value={nominee.relationship || ""}
                      onChange={(e) => setNominee({ ...nominee, relationship: e.target.value })}
                    >
                      <option value="">Select Relationship</option>
                      <option value="spouse">Spouse</option>
                      <option value="parent">Parent</option>
                      <option value="child">Child</option>
                      <option value="sibling">Sibling</option>
                      <option value="other">Other</option>
                    </select>
                  </Field>
                  <Field label="Date of Birth" required>
                    <DateOfBirthPicker
                      value={nominee.dateOfBirth}
                      onChange={(date) => setNominee({ ...nominee, dateOfBirth: date })}
                      placeholder="DD/MM/YYYY"
                    />
                  </Field>
                  <Field label="Phone Number">
                    <Input
                      placeholder="+91 XXXXX XXXXX"
                      value={nominee.phone || ""}
                      onChange={(e) => setNominee({ ...nominee, phone: e.target.value })}
                    />
                  </Field>
                </div>
              </section>
            )}

          </div>

          {/* RIGHT COLUMN - Plan Summary (Sticky) */}
          <div className="lg:col-span-1">
            <div className="sticky top-20 space-y-6">
              {/* PLAN SUMMARY */}
              <section className="rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 via-card to-accent/5 backdrop-blur-sm p-6 shadow-xl">
                <div className="flex items-center gap-2 mb-5">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-primary/20 to-accent/20">
                    <Shield className="size-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold">Plan Summary</h2>
                    <p className="text-xs text-muted-foreground">Your selected coverage</p>
                  </div>
                </div>

                {/* Insurer Card */}
                <div className="mb-5 p-4 rounded-xl bg-card border border-border/50 shadow-sm">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="relative flex items-center justify-center size-16 rounded-lg bg-white border border-border/50 p-2 shadow-sm">
                      <img
                        src={INSURER_LOGOS[(data as any).plan?.insurer] || "/insurer-logo.jpg"}
                        alt={`${(data as any).plan?.insurer || "Insurer"} logo`}
                        className="w-full h-full object-contain"
                        onError={(e) => {
                          e.currentTarget.src = "/insurer-logo.jpg"
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-base">{(data as any).plan?.insurer || "ICICI Lombard"}</div>
                      <div className="text-xs text-muted-foreground">
                        {(data as any).plan?.settlementRatio || 95}% Claim Settlement • {Number((data as any).plan?.garages || 0).toLocaleString()} Garages
                      </div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2 rounded-lg bg-muted/50">
                      <div className="text-muted-foreground mb-0.5">Premium</div>
                      <div className="font-bold text-primary">₹{Number((data as any).plan?.price || 0).toLocaleString()}</div>
                    </div>
                    <div className="p-2 rounded-lg bg-muted/50">
                      <div className="text-muted-foreground mb-0.5">IDV</div>
                      <div className="font-semibold">₹{Number((data as any).plan?.idv || 0).toLocaleString()}</div>
                    </div>
                  </div>
                  
                  {/* Plan Type Badge */}
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="px-2 py-1 rounded-md bg-primary/10 text-primary font-medium capitalize">
                      {(data as any).plan?.planType || "Comprehensive"} Plan
                    </span>
                    <div className="flex items-center gap-1 text-green-600">
                      <CheckCircle2 className="size-3.5" />
                      <span className="font-semibold">{Number((data as any).plan?.settlementRatio || 95)}%</span>
                    </div>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-2.5 text-sm">
                  {/* Show OD and TP breakdown if available */}
                  {(price.baseOD > 0 || price.baseTP > 0) ? (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Own Damage (OD)</span>
                        <span className="font-medium">₹{price.baseOD.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">Third Party (TP)</span>
                        <span className="font-medium">₹{price.baseTP.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-border/30">
                        <span className="text-muted-foreground font-medium">Base Premium</span>
                        <span className="font-semibold">₹{price.base.toLocaleString()}</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Base Premium</span>
                      <span className="font-medium">₹{price.base.toLocaleString()}</span>
                    </div>
                  )}
                  {price.addons > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Add-ons</span>
                      <span className="font-medium text-blue-600">+ ₹{price.addons.toLocaleString()}</span>
                    </div>
                  )}
                  {price.ncb > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground flex items-center gap-1">
                        NCB Discount
                        {price.ncbPct > 0 && (
                          <span className="text-xs">({price.ncbPct}%)</span>
                        )}
                      </span>
                      <span className="font-medium text-green-600">− ₹{price.ncb.toLocaleString()}</span>
                    </div>
                  )}
                  {price.discount > 0 && (
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Special Discount</span>
                      <span className="font-medium text-green-600">− ₹{price.discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="border-t border-border/50 pt-2.5 flex items-center justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span className="font-medium">₹{price.subtotal.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">GST ({price.gstPct || 18}%)</span>
                    <span className="font-medium">+ ₹{price.gst.toLocaleString()}</span>
                  </div>
                  <div className="border-t-2 border-primary/20 pt-3 flex items-center justify-between">
                    <span className="font-bold">Total Amount</span>
                    <span className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                      ₹{price.total.toLocaleString()}
                    </span>
                  </div>
                </div>

                {/* Add-ons if any */}
                {data.addons && data.addons.length > 0 && (
                  <div className="mt-5">
                    <button
                      onClick={() => setShowAddons(!showAddons)}
                      className="w-full flex items-center justify-between p-3 rounded-lg bg-primary/5 border border-primary/20 hover:bg-primary/10 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <Shield className="size-4 text-primary" />
                        <span className="text-sm font-semibold text-primary">
                          Selected Add-ons ({data.addons.length})
                        </span>
                      </div>
                      {showAddons ? (
                        <ChevronUp className="size-4 text-primary" />
                      ) : (
                        <ChevronDown className="size-4 text-primary" />
                      )}
                    </button>
                    
                    {showAddons && (
                      <div className="mt-2 space-y-2">
                        {data.addons.map((addonKey: string, idx: number) => {
                          const addon = ADDONS[addonKey]
                          if (!addon) return null
                          return (
                            <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-muted/30 border border-border/50 animate-slide-up">
                              <div className="flex-1">
                                <div className="text-xs font-medium">{addon.name}</div>
                                <div className="text-[10px] text-muted-foreground line-clamp-1">{addon.description}</div>
                              </div>
                              <div className="ml-2 text-xs font-bold text-primary">₹{addon.price}</div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Inclusions & Exclusions */}
                {((data as any).plan?.inclusions || (data as any).plan?.exclusions) && (
                  <div className="mt-5 space-y-3">
                    {/* Inclusions */}
                    {(data as any).plan?.inclusions && (data as any).plan.inclusions.length > 0 && (
                      <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle2 className="size-4 text-green-600" />
                          <span className="text-sm font-semibold text-green-700">What's Covered</span>
                        </div>
                        <ul className="space-y-1.5">
                          {(data as any).plan.inclusions.slice(0, 5).map((item: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-green-700/90">
                              <CheckCircle2 className="size-3 mt-0.5 flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Exclusions */}
                    {(data as any).plan?.exclusions && (data as any).plan.exclusions.length > 0 && (
                      <div className="rounded-lg border border-red-500/20 bg-red-500/5 p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertCircle className="size-4 text-red-600" />
                          <span className="text-sm font-semibold text-red-700">Exclusions</span>
                        </div>
                        <ul className="space-y-1.5">
                          {(data as any).plan.exclusions.slice(0, 4).map((item: string, idx: number) => (
                            <li key={idx} className="flex items-start gap-2 text-xs text-red-700/90">
                              <X className="size-3 mt-0.5 flex-shrink-0" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>

        {/* Sticky CTA at Bottom - Full Width */}
        <div className="sticky bottom-0 mt-8 pb-6">
          <div className="rounded-2xl border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5 p-6 md:p-8 shadow-lg backdrop-blur-sm">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="size-5 text-green-500" />
                  <p className="font-semibold text-lg">Review Your Details</p>
                </div>
                <p className="text-sm text-muted-foreground">
                  Please ensure all information is accurate before proceeding to payment.
                </p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Shield className="size-3" />
                  <span>Your data is encrypted and secure</span>
                </div>
              </div>
                <div className="w-full md:w-auto flex gap-3">
                  <Button 
                    size="lg"
                    variant="outline"
                    className="w-full md:w-auto h-11 font-bold text-base px-8" 
                    onClick={() => router.back()}
                  >
                    ← Back
                  </Button>
                  <Button 
                    size="lg"
                    className="w-full md:w-auto h-11 shadow-glow font-bold text-base px-8" 
                    onClick={handleContinue}
                  >
                    Proceed to Payment →
                  </Button>
                </div>
            </div>
          </div>
        </div>
        </>
        )}
      </div>

      {/* Razorpay Payment Popup */}
      <RazorpayPopup
        open={showRazorpay}
        onOpenChange={setShowRazorpay}
        amount={price.total}
        planName={(data as any)?.plan?.insurer || "Insurance Plan"}
        customerName={customer.fullName}
        customerEmail={customer.email}
        customerPhone={customer.phone}
        onSuccess={handlePaymentSuccess}
        onFailure={(error) => {
          console.error('Payment failed:', error)
          alert('Payment failed. Please try again.')
        }}
      />

      {/* Document Upload Dialog (for Digit NSTP) */}
      <DocumentUploadDialog
        open={showDocumentUpload}
        onOpenChange={setShowDocumentUpload}
        onUploadComplete={handleDocumentUpload}
        customerDetails={{
          fullName: customer.fullName || "",
          mobileNumber: customer.phone || "",
          dateOfBirth: customer.dateOfBirth || "",
          gender: customer.gender || "MALE",
        }}
      />

      {/* Loading Overlay for Proposal Submission */}
      {isSubmittingProposal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="bg-card rounded-2xl p-8 shadow-2xl max-w-md w-full mx-4">
            <div className="flex flex-col items-center text-center">
              <div className="mb-4 p-4 rounded-full bg-primary/10 animate-pulse">
                <Shield className="size-12 text-primary" />
              </div>
              <h3 className="text-xl font-bold mb-2">Processing Your Proposal</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Please wait while we submit your insurance proposal...
              </p>
              <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary animate-[progress_2s_ease-in-out_infinite]" 
                     style={{
                       animation: 'progress 2s ease-in-out infinite',
                     }} 
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

// Helper Components
function Field({ label, children, required, className }: { label: string; children: React.ReactNode; required?: boolean; className?: string }) {
  return (
    <label className={`grid gap-1.5 ${className || ""}`}>
      <span className="text-sm font-medium text-muted-foreground">
        {label} {required && <span className="text-red-500">*</span>}
      </span>
      {children}
    </label>
  )
}

function InfoField({ label, value, primary, className }: { label: string; value?: string; primary?: boolean; className?: string }) {
  return (
    <div className={`${className || ""}`}>
      <div className="text-xs text-muted-foreground mb-1">
        <span>{label}</span>
      </div>
      <div className={`${primary ? "text-base font-bold" : "text-sm font-medium"}`}>
        {value || "—"}
      </div>
    </div>
  )
}

