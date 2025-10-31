"use client"

import { useMemo, useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import axios from "axios"
import { type Plan, type PlanType, PlanCard } from "@/components/plan-card"
import { HorizontalPlanCard } from "@/components/horizontal-plan-card"
import { CompareBar } from "@/components/compare-bar"
import { BackgroundIllustration } from "@/components/background-illustration"
import { VehicleInfoBar } from "@/components/vehicle-info-bar"
import { IDVAdjustmentDialog } from "@/components/idv-adjustment-dialog"
import { CoverageSelector } from "@/components/coverage-selector"
import { Button } from "@/components/ui/button"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Shield, Info, ShieldCheck, Users, Car, Sparkles, Loader2, Calculator } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/lib/store"
import { fetchAllQuotes, fetchStoredQuotes, setNCBPercentage, setLeadData, updateComprehensiveQuotes, updateOwnDamageQuotes, updateThirdPartyQuotes } from "@/lib/store/slices/vehicleSlice"
import { toast } from "sonner"
import { calculateBasePremium, calculateFinalPremium, extractUserSelectableCoverages, calculateDynamicPremium, getBasePremium } from "@/lib/utils/coverage"
import { useThemeConfig } from "@/components/theme-config-provider"
import { NoQuotesEmptyState } from "@/components/no-quotes-empty-state"

const PLANS: Plan[] = [
  // Comprehensive Plans (6 plans)
  {
    id: "p1",
    insurer: "ICICI Lombard",
    rating: 4.6,
    price: 7249,
    originalPrice: 8999,
    discountPct: 19,
    idv: 525000,
    garages: 3200,
    settlementRatio: 97,
    addOnsIncluded: 3,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Personal accident cover (owner-driver)",
      "Cashless network garages",
      "Towing assistance",
    ],
    exclusions: [
      "Drunk driving",
      "Unauthorised usage",
      "Regular wear and tear",
      "Mechanical breakdown",
      "War and nuclear risks",
    ],
  },
  {
    id: "p2",
    insurer: "Digit Insurance",
    rating: 4.3,
    price: 6899,
    idv: 500000,
    garages: 2800,
    settlementRatio: 95,
    addOnsIncluded: 2,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Cashless network garages",
      "24x7 roadside assistance",
    ],
    exclusions: ["Drunk driving", "Unauthorised usage", "Regular wear and tear", "Consequential losses"],
  },
  {
    id: "p3",
    insurer: "HDFC ERGO",
    rating: 4.8,
    price: 7999,
    originalPrice: 8999,
    discountPct: 11,
    idv: 540000,
    garages: 3500,
    settlementRatio: 98,
    addOnsIncluded: 5,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Personal accident cover (owner-driver)",
      "Zero depreciation (limited)",
      "Engine protect (add-on)",
    ],
    exclusions: ["Wear and tear", "Electrical/mechanical failure", "Racing/illegal usage", "War and nuclear risks"],
  },
  {
    id: "p4",
    insurer: "Bajaj Allianz",
    rating: 4.2,
    price: 6599,
    idv: 480000,
    garages: 2500,
    settlementRatio: 94,
    addOnsIncluded: 1,
    planType: "comprehensive",
    inclusions: ["Third-party liability", "Own damage due to accident", "Cashless network garages"],
    exclusions: ["Drunk driving", "Unauthorised usage", "Consequential losses", "Wear and tear"],
  },
  {
    id: "p5",
    insurer: "Kotak General Insurance",
    rating: 4.4,
    price: 7150,
    originalPrice: 7999,
    discountPct: 10,
    idv: 515000,
    garages: 3100,
    settlementRatio: 96,
    addOnsIncluded: 3,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Personal accident cover",
      "Cashless network garages",
    ],
    exclusions: ["Drunk driving", "Unauthorised usage", "Regular wear and tear", "Consequential losses"],
  },
  {
    id: "p6",
    insurer: "Tata AIG",
    rating: 4.5,
    price: 7450,
    originalPrice: 8200,
    discountPct: 9,
    idv: 530000,
    garages: 3300,
    settlementRatio: 96,
    addOnsIncluded: 4,
    planType: "comprehensive",
    inclusions: [
      "Own damage due to accident",
      "Third-party liability",
      "Personal accident cover",
      "Cashless network garages",
      "Roadside assistance",
    ],
    exclusions: ["Drunk driving", "Unauthorised usage", "Regular wear and tear", "Consequential losses"],
  },
  // Third-Party Plans (3 plans)
  {
    id: "tp1",
    insurer: "ICICI Lombard",
    rating: 4.5,
    price: 3599,
    idv: 0,
    garages: 3200,
    settlementRatio: 97,
    addOnsIncluded: 0,
    planType: "third-party",
    inclusions: [
      "Third-party property damage",
      "Third-party bodily injury",
      "Death liability coverage",
      "Personal accident cover (owner-driver)",
    ],
    exclusions: ["Own damage", "Theft", "Natural calamities", "Fire damage"],
  },
  {
    id: "tp2",
    insurer: "Bajaj Allianz",
    rating: 4.3,
    price: 3299,
    idv: 0,
    garages: 2500,
    settlementRatio: 94,
    addOnsIncluded: 0,
    planType: "third-party",
    inclusions: [
      "Third-party property damage",
      "Third-party bodily injury",
      "Death liability coverage",
    ],
    exclusions: ["Own damage", "Theft", "Natural calamities", "Fire damage", "Personal belongings"],
  },
  {
    id: "tp3",
    insurer: "Digit Insurance",
    rating: 4.4,
    price: 3450,
    idv: 0,
    garages: 2800,
    settlementRatio: 95,
    addOnsIncluded: 0,
    planType: "third-party",
    inclusions: [
      "Third-party property damage",
      "Third-party bodily injury",
      "Death liability coverage",
      "Personal accident cover (owner-driver)",
    ],
    exclusions: ["Own damage", "Theft", "Natural calamities", "Fire damage"],
  },
  // Own Damage Plans (2 plans)
  {
    id: "od1",
    insurer: "HDFC ERGO",
    rating: 4.7,
    price: 3899,
    originalPrice: 4299,
    discountPct: 9,
    idv: 540000,
    garages: 3500,
    settlementRatio: 98,
    addOnsIncluded: 2,
    planType: "own-damage",
    inclusions: [
      "Own damage due to accident",
      "Fire and explosion damage",
      "Theft coverage",
      "Natural calamities",
      "Cashless network garages",
    ],
    exclusions: ["Third-party liability", "Drunk driving", "Regular wear and tear", "Consequential losses"],
  },
  {
    id: "od2",
    insurer: "Kotak General Insurance",
    rating: 4.4,
    price: 3650,
    idv: 515000,
    garages: 3100,
    settlementRatio: 96,
    addOnsIncluded: 1,
    planType: "own-damage",
    inclusions: [
      "Own damage due to accident",
      "Fire and explosion damage",
      "Theft coverage",
      "Cashless network garages",
    ],
    exclusions: ["Third-party liability", "Drunk driving", "Regular wear and tear", "Mechanical breakdown"],
  },
]

export default function PlansPage() {
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { quotesData, loading, leadData, ncbPercentage } = useAppSelector(state => state.vehicle)
  const { theme } = useThemeConfig() // Get theme config
  const [selected, setSelected] = useState<string[]>([])
  const [planTypeFilter, setPlanTypeFilter] = useState<PlanType | "all">("all")
  const [apiPlans, setApiPlans] = useState<Plan[]>([])
  const [isRefetching, setIsRefetching] = useState(false)
  
  // IDV state - now using actual values instead of percentages
  const [selectedIDV, setSelectedIDV] = useState<number | null>(null)
  const [idvRanges, setIdvRanges] = useState<{
    min: number
    max: number
    default: number
  } | null>(null)
  
  // Global coverage selection - applies to ALL plans
  const [selectedCoverages, setSelectedCoverages] = useState<string[]>([])

  // Helper component to render the correct card type based on theme
  const PlanCardComponent = theme.planCardLayout === "horizontal" ? HorizontalPlanCard : PlanCard

  // Refetch quotes function - can be called manually or on mount
  const refetchQuotes = async () => {
    // Check if quotes already exist
    const hasQuotes = quotesData.comprehensive?.quotes?.length || 
                     quotesData.ownDamage?.quotes?.length || 
                     quotesData.thirdParty?.quotes?.length
    
    if (hasQuotes && !isRefetching) {
      console.log('✅ Quotes already available, skipping refetch')
      return
    }

    if (loading || isRefetching) {
      console.log('⏳ Already loading/refetching, skipping')
      return
    }

    try {
      // Get vehicle data from localStorage
      const vehicleSelected = localStorage.getItem('vehicle.selected')
      if (!vehicleSelected) {
        console.warn('⚠️ No vehicle selected')
        toast.error('Please select a vehicle first', { id: 'no-vehicle' })
        router.push('/vehicle')
        return
      }

      const vehicle = JSON.parse(vehicleSelected)
      const regNumber = vehicle.regNumber
      
      console.log('🔄 Refetching quotes for vehicle:', regNumber)
      setIsRefetching(true)
      toast.loading('Loading insurance quotes...', { id: 'refetch-quotes' })

      // STEP 1: Try to fetch from database first (faster, no API calls)
      const storedQuoteIdsKey = `quotes.ids.${regNumber}`
      const storedQuoteIdsStr = localStorage.getItem(storedQuoteIdsKey)
      
      if (storedQuoteIdsStr) {
        try {
          const quoteIds = JSON.parse(storedQuoteIdsStr)
          console.log('📦 Found stored quoteIds, fetching from database:', quoteIds)
          
          const result = await dispatch(fetchStoredQuotes({ quoteIds }))
          
          if (fetchStoredQuotes.fulfilled.match(result)) {
            console.log('✅ Quotes loaded from database successfully')
            toast.success('Insurance quotes loaded from database', { id: 'refetch-quotes' })
            setIsRefetching(false)
            return // Success! No need to call external API
          } else {
            console.warn('⚠️ Failed to fetch from database, falling back to API:', result.payload)
          }
        } catch (error) {
          console.warn('⚠️ Error fetching from database, falling back to API:', error)
        }
      } else {
        console.log('📭 No stored quoteIds found, will fetch from API')
      }

      // STEP 2: Fallback to API if database fetch failed or no stored IDs
      console.log('🌐 Fetching quotes from external API...')

      // Get API data from localStorage
      const apiDataKey = `vehicle.api.${regNumber}`
      const apiDataStr = localStorage.getItem(apiDataKey)
      
      if (!apiDataStr) {
        console.warn('⚠️ No API data found for vehicle')
        toast.error('Vehicle data not found. Please go back and search again.', { id: 'refetch-quotes' })
        router.push('/vehicle')
        return
      }

      const apiData = JSON.parse(apiDataStr)
      const rawData = apiData.rawData || apiData.fullResponse?.results?.[0]?._rawData?.data || {}

      // Get or restore lead data from localStorage
      let clientLeadId = leadData?.clientLeadId
      if (!clientLeadId) {
        const leadDataKey = `vehicle.lead.${regNumber}`
        const leadDataStr = localStorage.getItem(leadDataKey)
        if (leadDataStr) {
          const storedLeadData = JSON.parse(leadDataStr)
          clientLeadId = storedLeadData.leadData?.clientLeadId
          
          // Restore to Redux
          if (clientLeadId) {
            dispatch(setLeadData({
              leadTransactionId: storedLeadData.leadData.leadTransactionId,
              salesLeadId: storedLeadData.leadData.salesLeadId,
              clientLeadId: storedLeadData.leadData.clientLeadId,
            }))
          }
        }
      }

      if (!clientLeadId) {
        console.error('❌ No lead ID found')
        toast.error('Lead information not found. Please go back and try again.', { id: 'refetch-quotes' })
        router.push('/vehicle')
        return
      }

      // Get NCB percentage from Redux or localStorage
      let ncb = ncbPercentage || 0
      if (!ncb) {
        const storedNCB = localStorage.getItem('ncb.percentage')
        if (storedNCB) {
          ncb = parseInt(storedNCB, 10)
          dispatch(setNCBPercentage(ncb))
        }
      }

      // Prepare vehicle details for quote API
      const vehicleDetails = {
        make: rawData.enMake || vehicle.make,
        model: rawData.enModel || rawData.model || vehicle.model,
        variant: rawData.variant || vehicle.variant,
        rtoCode: rawData.regAuthority?.substring(0, 4) || vehicle.rto?.substring(0, 4),
        dateOfRegistration: rawData.regDate || vehicle.regDate,
        registrationNo: rawData.regNo || vehicle.regNumber,
        vehicleType: '2W',
      }

      // Prepare customer details
      const customerDetails = {
        gender: rawData.customerDetails?.gender || 'MALE',
        pincode: rawData.customerDetails?.pincode || '125001',
        dobOrDoi: rawData.customerDetails?.dobOrDoi || '05/11/1991',
        fullName: rawData.owner || rawData.customerDetails?.fullName || 'Customer',
        customerType: 'INDIVIDUAL',
        mobileNumber: rawData.customerDetails?.mobileNumber || '9999999999',
      }

      // Prepare previous policy details if available
      const previousPolicyDetails = rawData.previousPolicyDetails || apiData.previousPolicyDetails

      // Get applicable plan types
      const applicablePlanTypes = rawData.newInsuranceDetails?.applicablePlanTypes || 
                                 apiData.newInsuranceDetails?.applicablePlanTypes ||
                                 ['1OD+1TP', '1OD', '1TP']

      // Fetch all quotes
      console.log('📡 Calling fetchAllQuotes with:', {
        clientLeadId,
        vehicleDetails,
        customerDetails,
        previousPolicyDetails,
        ncbPercentage: ncb,
        applicablePlanTypes,
      })

      // Initial coverages - all false, format: [{coverageCode, coverageValue}]
      const allCoveragesList = [
        'PACover',
        'roadsideAssistance',
        'consumable',
        'engineProtection',
        'ncbProtection',
        'tyreProtection',
        'electricalAccessories',
        'nonElectricalAccessories',
        'depreciation',
        'zeroDep',
        'keyAndLockReplacement',
        'returnToInvoice',
        'invoiceCover',
        'lossOfPersonalBelongings',
        'rimProtection',
        'externalBiFuelKit',
        'llPaidDriver',
        'unnamedPaidDriver',
      ]
      
      const initialCoverages = allCoveragesList.map(code => ({
        coverageCode: code,
        coverageValue: "false"
      }))

      const result = await dispatch(fetchAllQuotes({
        clientLeadId,
        vehicleDetails,
        customerDetails,
        previousPolicyDetails,
        ncbPercentage: ncb,
        idvPreference: 'minimumIdv',
        coverages: initialCoverages,
        applicablePlanTypes,
      }))

      if (fetchAllQuotes.fulfilled.match(result)) {
        console.log('✅ Quotes fetched from API successfully')
        
        // Extract and store quoteIds for future retrieval from database
        const quoteIds: any = {}
        
        result.payload.forEach((item: any) => {
          if (item.data && item.data.quoteId) {
            if (item.planType === '1OD+1TP') {
              quoteIds.comprehensive = item.data.quoteId
            } else if (item.planType === '1OD') {
              quoteIds.ownDamage = item.data.quoteId
            } else if (item.planType === '1TP') {
              quoteIds.thirdParty = item.data.quoteId
            }
          }
        })
        
        // Store quoteIds in localStorage for database retrieval on future visits
        if (Object.keys(quoteIds).length > 0) {
          try {
            const storedQuoteIdsKey = `quotes.ids.${regNumber}`
            localStorage.setItem(storedQuoteIdsKey, JSON.stringify(quoteIds))
            console.log('✅ Stored quoteIds for future retrieval:', quoteIds)
          } catch (error) {
            console.error('Failed to store quoteIds:', error)
          }
        }
        
        toast.success('Insurance quotes loaded successfully', { id: 'refetch-quotes' })
      } else {
        console.error('❌ Failed to refetch quotes:', result.payload)
        toast.error('Failed to fetch quotes. Please try again.', { id: 'refetch-quotes' })
      }
    } catch (error: any) {
      console.error('❌ Error refetching quotes:', error)
      toast.error('Failed to fetch quotes. Please try again.', { id: 'refetch-quotes' })
    } finally {
      setIsRefetching(false)
    }
  }

  // Transform API quotes to Plan format
  useEffect(() => {
    console.log('🔍 Transforming quotes from Redux:', quotesData)
    const transformedPlans: Plan[] = []

    // Helper to map insurer code to display name
    const mapInsurerName = (code: string): string => {
      const mapping: Record<string, string> = {
        'ICICI_DIGITAL': 'ICICI Lombard',
        'DIGIT': 'Digit Insurance',
        'HDFC_ERGO': 'HDFC ERGO',
        'BAJAJ': 'Bajaj Allianz',
        'KOTAK': 'Kotak General Insurance',
        'TATA_AIG': 'Tata AIG',
      }
      return mapping[code] || code
    }

    // Transform Comprehensive quotes (1OD+1TP)
    if (quotesData.comprehensive?.quotes) {
      const comprehensiveQuotes = quotesData.comprehensive.quotes
      console.log('📊 Comprehensive quotes:', comprehensiveQuotes)
      comprehensiveQuotes.forEach((quote: any, index: number) => {
        if (quote.data && quote.status === "SUCCESS") {
          const data = quote.data
          transformedPlans.push({
            id: `comp-${data.insurerCode}-${quote.quotePlanId}`,
            insurer: mapInsurerName(data.insurerCode),
            rating: 4.5,
            price: Math.round(data.premiumDetails.premium),
            idv: data.idvDetails.selected,
            garages: 3000,
            settlementRatio: 95,
            addOnsIncluded: data.premiumDetails.premiumBreakup.coverages?.length || 0,
            planType: "comprehensive",
            quotePlanId: quote.quotePlanId,
            insurerCode: data.insurerCode,
            inspectionRequired: data.inspectionRequired,
            idvRange: {
              min: data.idvDetails.minimum,
              max: data.idvDetails.maximum,
              default: data.idvDetails.default,
            },
            premiumBreakup: data.premiumDetails.premiumBreakup,
            inclusions: [
              "Own damage due to accident",
              "Third-party liability",
              "Personal accident cover",
              "Cashless network garages",
            ],
            exclusions: [
              "Drunk driving",
              "Unauthorized usage",
              "Regular wear and tear",
            ],
          })
        }
      })
    }

    // Transform Own Damage quotes (1OD)
    if (quotesData.ownDamage?.quotes) {
      quotesData.ownDamage.quotes.forEach((quote: any) => {
        if (quote.data && quote.status === "SUCCESS") {
          const data = quote.data
          transformedPlans.push({
            id: `od-${data.insurerCode}-${quote.quotePlanId}`,
            insurer: mapInsurerName(data.insurerCode),
            rating: 4.5,
            price: Math.round(data.premiumDetails.premium),
            idv: data.idvDetails.selected,
            garages: 3000,
            settlementRatio: 95,
            addOnsIncluded: data.premiumDetails.premiumBreakup.coverages?.length || 0,
            planType: "own-damage",
            quotePlanId: quote.quotePlanId,
            insurerCode: data.insurerCode,
            inspectionRequired: data.inspectionRequired,
            idvRange: {
              min: data.idvDetails.minimum,
              max: data.idvDetails.maximum,
              default: data.idvDetails.default,
            },
            premiumBreakup: data.premiumDetails.premiumBreakup,
            inclusions: [
              "Own damage due to accident",
              "Fire and explosion damage",
              "Theft coverage",
            ],
            exclusions: [
              "Third-party liability",
              "Drunk driving",
            ],
          })
        }
      })
    }

    // Transform Third Party quotes (1TP)
    if (quotesData.thirdParty?.quotes) {
      quotesData.thirdParty.quotes.forEach((quote: any) => {
        if (quote.data && quote.status === "SUCCESS") {
          const data = quote.data
          transformedPlans.push({
            id: `tp-${data.insurerCode}-${quote.quotePlanId}`,
            insurer: mapInsurerName(data.insurerCode),
            rating: 4.5,
            price: Math.round(data.premiumDetails.premium),
            idv: 0,
            garages: 3000,
            settlementRatio: 95,
            addOnsIncluded: 0,
            planType: "third-party",
            quotePlanId: quote.quotePlanId,
            insurerCode: data.insurerCode,
            inspectionRequired: data.inspectionRequired,
            premiumBreakup: data.premiumDetails.premiumBreakup,
            inclusions: [
              "Third-party property damage",
              "Third-party bodily injury",
              "Death liability coverage",
            ],
            exclusions: [
              "Own damage",
              "Theft",
            ],
          })
        }
      })
    }

    console.log('✅ Transformed plans:', transformedPlans)
    setApiPlans(transformedPlans)
    
    // Calculate global IDV ranges from all plans (comprehensive and own-damage only)
    const plansWithIDV = transformedPlans.filter(p => 
      p.planType === 'comprehensive' || p.planType === 'own-damage'
    )
    
    if (plansWithIDV.length > 0) {
      // Find the minimum of all minimums and maximum of all maximums
      const allMinimums = plansWithIDV
        .filter(p => p.idvRange?.min)
        .map(p => p.idvRange!.min)
      const allMaximums = plansWithIDV
        .filter(p => p.idvRange?.max)
        .map(p => p.idvRange!.max)
      const allDefaults = plansWithIDV
        .filter(p => p.idvRange?.default)
        .map(p => p.idvRange!.default)
      
      if (allMinimums.length > 0 && allMaximums.length > 0) {
        const globalMin = Math.min(...allMinimums)
        const globalMax = Math.max(...allMaximums)
        const globalDefault = allDefaults.length > 0 
          ? Math.round(allDefaults.reduce((a, b) => a + b, 0) / allDefaults.length)
          : Math.round((globalMin + globalMax) / 2)
        
        setIdvRanges({
          min: globalMin,
          max: globalMax,
          default: globalDefault
        })
        
        // Set initial selected IDV if not already set
        if (selectedIDV === null) {
          setSelectedIDV(globalMin) // Start with minimum IDV
        }
        
        console.log('✅ IDV Ranges calculated:', {
          min: globalMin,
          max: globalMax,
          default: globalDefault
        })
      }
    }
  }, [quotesData])

  const plans = useMemo(() => {
    // Force use API plans if available, don't use mock data
    console.log('🔍 Plans calculation - API plans count:', apiPlans.length)
    console.log('🔍 apiPlans:', apiPlans)
    console.log('🔍 Using source:', apiPlans.length > 0 ? 'API DATA ✅' : 'MOCK DATA ⚠️')
    console.log('🎨 Coverage mode:', theme.coverageMode)
    
    // FORCE API data if available - don't mix with mock
    const sourcePlans = apiPlans.length > 0 ? apiPlans : []
    
    // Filter by plan type first
    const filteredPlans = planTypeFilter === "all" 
      ? sourcePlans 
      : sourcePlans.filter((p) => p.planType === planTypeFilter)
    
    console.log('📊 Filtered plans count:', filteredPlans.length, 'for filter:', planTypeFilter)
    
    // For API plans, calculate price based on globally selected coverages
    return filteredPlans.map((p) => {
      // If plan has premiumBreakup from API, calculate dynamically
      if (p.premiumBreakup) {
        // Get insurer's available coverages
        const insurerCoverages = p.premiumBreakup.coverages || []
        const insurerCoverageCodes = insurerCoverages.map(c => c.coverageCode)
        
        // Filter global selection to only include coverages this insurer supports
        const applicableCoverages = selectedCoverages.filter(code => 
          insurerCoverageCodes.includes(code)
        )
        
        // ✅ Calculate based on coverage mode
        if (theme.coverageMode === 'dynamic-pricing') {
          // 🎯 Dynamic mode: Client-side calculation
          console.log(`🎯 Calculating dynamic premium for ${p.insurer} (${p.insurerCode}):`, {
            planId: p.id,
            hasPremiumBreakup: !!p.premiumBreakup,
            basicODPremium: p.premiumBreakup?.basicODPremium,
            basicTPPremium: p.premiumBreakup?.basicTPPremium,
            coveragesInBreakup: p.premiumBreakup?.coverages?.length,
            applicableCoverages
          })
          
          const dynamicCalc = calculateDynamicPremium(p, applicableCoverages)
          
          console.log(`🎯 Plan ${p.id} (Dynamic) - Base: ₹${dynamicCalc.basePremium}, Add-ons: ₹${dynamicCalc.addonsTotal}, GST: ₹${dynamicCalc.gst}, Total: ₹${dynamicCalc.total}`)
          
          return {
            ...p,
            // Use dynamically calculated price
            price: dynamicCalc.total,
            // Store dynamic calculation details for display
            dynamicPremium: dynamicCalc,
            // Store which coverages from global selection this insurer supports
            applicableCoverages,
            // Store selected coverages for comparison dialog
            selectedCoverages: applicableCoverages,
          }
        } else {
          // 📡 Manual fetch mode: Use API response price
          const calculated = calculateFinalPremium(p.premiumBreakup, applicableCoverages, p.premium || p.price)
          
          console.log(`📋 Plan ${p.id} (Manual) - Base: ₹${calculated.basePremium}, Coverages: ₹${calculated.coveragesTotal}, Total: ₹${calculated.total}`)
          
          return {
            ...p,
            // Use calculated price based on applicable coverages
            price: calculated.total || p.price,
            // Store calculation details for display
            calculatedPremium: calculated,
            // Store which coverages from global selection this insurer supports
            applicableCoverages,
            // Store selected coverages for comparison dialog
            selectedCoverages: applicableCoverages,
          }
        }
      }
      
      // No adjustment needed for mock plans - they don't have IDV
      return {
        ...p,
        applicableCoverages: [],
      }
    })
  }, [apiPlans, planTypeFilter, selectedCoverages, selectedIDV, theme.coverageMode])

  const toggle = (id: string) => {
    setSelected((s) => {
      if (s.includes(id)) return s.filter((x) => x !== id)
      if (s.length >= 3) return s // max 3
      return [...s, id]
    })
  }

  // Toggle global coverage selection
  const toggleCoverage = async (coverageCode: string) => {
    const newSelectedCoverages = selectedCoverages.includes(coverageCode)
      ? selectedCoverages.filter(c => c !== coverageCode)
      : [...selectedCoverages, coverageCode]
    
    setSelectedCoverages(newSelectedCoverages)
    
    // ✅ Check coverage mode
    if (theme.coverageMode === 'dynamic-pricing') {
      // Dynamic mode: No API call, premium updates happen in plan cards via calculateDynamicPremium
      console.log('🎯 Dynamic mode: Coverage toggled client-side', {
        coverage: coverageCode,
        selected: newSelectedCoverages
      })
      // Premium recalculation will happen automatically in useMemo below
    } else {
      // Manual fetch mode: API call to get new quotes
      console.log('📡 Manual mode: Fetching updated quotes from API')
      await refetchQuotesWithUpdates({
        coverages: newSelectedCoverages,
        idv: selectedIDV,
        reason: 'coverage_change'
      })
    }
  }

  // Clear all selected coverages
  const clearAllCoverages = async () => {
    setSelectedCoverages([])
    
    // ✅ Check coverage mode
    if (theme.coverageMode === 'dynamic-pricing') {
      // Dynamic mode: No API call, just clear selections
      console.log('🎯 Dynamic mode: Coverages cleared client-side')
    } else {
      // Manual fetch mode: API call to get quotes without coverages
      console.log('📡 Manual mode: Fetching quotes without coverages')
      await refetchQuotesWithUpdates({
        coverages: [],
        idv: selectedIDV,
        reason: 'coverage_clear'
      })
    }
  }

  // Refetch quotes when IDV or coverages change
  const refetchQuotesWithUpdates = async (options: {
    coverages?: string[]
    idv?: number | null
    reason: 'idv_change' | 'coverage_change' | 'coverage_clear'
  }) => {
    try {
      const { coverages = selectedCoverages, idv = selectedIDV, reason } = options
      
      // Get stored quote IDs
      const vehicle = JSON.parse(localStorage.getItem('vehicle.selected') || '{}')
      const regNumber = vehicle.regNumber
      const storedQuoteIdsKey = `quotes.ids.${regNumber}`
      const storedQuoteIdsStr = localStorage.getItem(storedQuoteIdsKey)
      
      if (!storedQuoteIdsStr) {
        console.warn('⚠️ No quote IDs found for refetch')
        toast.error('Unable to update quotes. Please refresh the page.')
        return
      }
      
      const quoteIds = JSON.parse(storedQuoteIdsStr)
      
      // Get clientLeadId - try Redux first, then localStorage
      let clientLeadId = leadData?.clientLeadId
      
      if (!clientLeadId) {
        // Try to restore from localStorage
        const leadDataKey = `vehicle.lead.${regNumber}`
        const leadDataStr = localStorage.getItem(leadDataKey)
        
        if (leadDataStr) {
          try {
            const storedLeadData = JSON.parse(leadDataStr)
            clientLeadId = storedLeadData.leadData?.clientLeadId
            
            // Restore to Redux for future use
            if (clientLeadId && storedLeadData.leadData) {
              dispatch(setLeadData({
                leadTransactionId: storedLeadData.leadData.leadTransactionId,
                salesLeadId: storedLeadData.leadData.salesLeadId,
                clientLeadId: storedLeadData.leadData.clientLeadId,
              }))
              console.log('✅ Restored leadData from localStorage:', clientLeadId)
            }
          } catch (error) {
            console.error('Failed to parse stored lead data:', error)
          }
        }
      }
      
      if (!clientLeadId) {
        console.error('❌ No lead ID found in Redux or localStorage')
        toast.error('Session expired. Please go back and try again.')
        router.push('/vehicle')
        return
      }
      
      console.log('✅ Using clientLeadId:', clientLeadId)
      
      setIsRefetching(true)
      const toastId = reason === 'idv_change' ? 'idv-update' : 'coverage-update'
      toast.loading(
        reason === 'idv_change' 
          ? 'Updating IDV...' 
          : 'Updating coverage...',
        { id: toastId }
      )
      
      // Get vehicle and customer details from localStorage
      const apiDataKey = `vehicle.api.${regNumber}`
      const apiDataStr = localStorage.getItem(apiDataKey)
      
      if (!apiDataStr) {
        throw new Error('Vehicle data not found')
      }
      
      const apiData = JSON.parse(apiDataStr)
      const rawData = apiData.rawData || apiData.fullResponse?.results?.[0]?._rawData?.data || {}
      
      const vehicleDetails = {
        make: rawData.enMake || vehicle.make,
        model: rawData.enModel || rawData.model || vehicle.model,
        variant: rawData.variant || vehicle.variant,
        rtoCode: rawData.vehicleDetails?.rtoCode?.internalName || vehicle.regNo?.substring(0, 4),
        dateOfRegistration: rawData.regDate || vehicle.regDate,
        registrationNo: rawData.regNo || vehicle.regNumber,
        vehicleType: '2W',
      }
      
      const customerDetails = {
        gender: rawData.customerDetails?.gender || 'MALE',
        pincode: rawData.customerDetails?.pincode || '125001',
        dobOrDoi: rawData.customerDetails?.dobOrDoi || '05/11/1991',
        fullName: rawData.owner || rawData.customerDetails?.fullName || 'Customer',
        customerType: 'INDIVIDUAL',
        mobileNumber: rawData.customerDetails?.mobileNumber || '9999999999',
      }
      
      // Build cleaned previousPolicyDetails - only include necessary fields
      const rawPreviousPolicy = rawData.previousPolicyDetails || {}
      const ncb = ncbPercentage || 0
      const previousPolicyDetails = {
        planType: rawPreviousPolicy.recommendedPlanType?.internalName || '1OD+1TP',
        validTill: rawPreviousPolicy.validTill || rawPreviousPolicy.tpExpiryDate || '',
        insurerCode: rawPreviousPolicy.insurerCode || '',
        noClaimBonus: ncb?.toString() || rawPreviousPolicy.suggestedNoClaimBonus?.internalName || '0',
        odExpiryDate: rawPreviousPolicy.odExpiryDate || rawPreviousPolicy.validTill || '',
        tpExpiryDate: rawPreviousPolicy.tpExpiryDate || rawPreviousPolicy.validTill || '',
        hasFiledClaim: rawPreviousPolicy.hasFiledClaim || 'false',
        prevInsurerCode: rawPreviousPolicy.insurerCode || '',
        coverages: []
      }
      
      // Determine IDV value to send
      let idvValue: string | number = 'minimumIdv'
      if (idv !== null && idvRanges) {
        if (idv === idvRanges.min) {
          idvValue = 'minimumIdv'
        } else if (idv === idvRanges.max) {
          idvValue = 'maximumIdv'
        } else if (idv === idvRanges.default) {
          idvValue = 'defaultIdv'
        } else {
          idvValue = idv // actual number
        }
      }
      
      // Build coverages array - format: [{coverageCode, coverageValue}]
      const allCoveragesList = [
        'PACover',
        'roadsideAssistance',
        'consumable',
        'engineProtection',
        'ncbProtection',
        'tyreProtection',
        'electricalAccessories',
        'nonElectricalAccessories',
        'depreciation',
        'zeroDep',
        'keyAndLockReplacement',
        'returnToInvoice',
        'invoiceCover',
        'lossOfPersonalBelongings',
        'rimProtection',
        'externalBiFuelKit',
        'llPaidDriver',
        'unnamedPaidDriver',
      ]
      
      const coveragesArray = allCoveragesList.map(code => ({
        coverageCode: code,
        coverageValue: coverages.includes(code) ? "true" : "false"
      }))
      
      // Plan types to refetch (skip 1TP for IDV changes, include all for coverage changes)
      const planTypesToRefetch = reason === 'idv_change' 
        ? ['1OD+1TP', '1OD']
        : ['1OD+1TP', '1OD', '1TP']
      
      // Make parallel API calls
      const quotePromises = planTypesToRefetch.map(planType => {
        const quoteId = planType === '1OD+1TP' 
          ? quoteIds.comprehensive
          : planType === '1OD'
            ? quoteIds.ownDamage
            : quoteIds.thirdParty
        
        if (!quoteId) {
          console.warn(`⚠️ No quoteId found for ${planType}`)
          return null
        }
        
        // Get all plan insurers from Redux for quoteFrom
        const allInsurerCodes = new Set<string>()
        if (quotesData.comprehensive?.quotes) {
          quotesData.comprehensive.quotes.forEach((q: any) => {
            if (q.insurerCode) allInsurerCodes.add(q.insurerCode)
          })
        }
        if (quotesData.ownDamage?.quotes) {
          quotesData.ownDamage.quotes.forEach((q: any) => {
            if (q.insurerCode) allInsurerCodes.add(q.insurerCode)
          })
        }
        if (quotesData.thirdParty?.quotes) {
          quotesData.thirdParty.quotes.forEach((q: any) => {
            if (q.insurerCode) allInsurerCodes.add(q.insurerCode)
          })
        }
        
        // ✅ Ensure quoteFrom is never empty - fallback to default insurers
        const quoteFrom = allInsurerCodes.size > 0 
          ? Array.from(allInsurerCodes) 
          : ['DIGIT', 'ICICI_DIGITAL']
        
        // Build request payload - matching expected format
        const payload: any = {
          quoteFrom, // ✅ Array of insurer codes
          clientLeadId, // ✅ Client lead ID
          quoteId, // ✅ Quote ID for this plan type
          planType, // ✅ Plan type at root level
          registrationNo: vehicleDetails.registrationNo, // ✅ Registration number at root level
          vehicleDetails,
          customerDetails,
          previousPolicyDetails,
          newInsuranceDetails: {
            planType: planType, // ✅ Plan type in newInsuranceDetails
            coverages: coveragesArray, // ✅ User's updated coverage selections
          }
        }
        
        // Only add IDV for plans that support it (1OD+1TP and 1OD)
        if (planType === '1OD+1TP' || planType === '1OD') {
          payload.newInsuranceDetails.idv = idvValue // ✅ User's updated IDV selection
        }
        
        console.log(`📤 Sending ${planType} quote update request:`, JSON.stringify(payload, null, 2))
        
        return axios.post('/api/motor/quotes', payload)
          .then(response => ({
            planType,
            data: response.data,
          }))
          .catch(error => ({
            planType,
            error: error.response?.data?.message || 'Failed to update quotes',
          }))
      }).filter(Boolean)
      
      const results = await Promise.all(quotePromises)
      
      // Check for errors
      const hasErrors = results.some((result: any) => result?.error)
      if (hasErrors) {
        const errorResults = results.filter((result: any) => result?.error)
        console.error('❌ Some quotes failed to update:', errorResults)
        throw new Error('Failed to update some quotes')
      }
      
      // Manually trigger Redux state update by dispatching the fulfilled action
      // This is necessary because we're not using the thunk directly
      results.forEach((result: any) => {
        if (result && result.data && !result.error) {
          // Update the specific quote type in Redux state
          if (result.planType === '1OD+1TP') {
            // Update comprehensive quotes
            dispatch(updateComprehensiveQuotes(result.data))
          } else if (result.planType === '1OD') {
            // Update own damage quotes
            dispatch(updateOwnDamageQuotes(result.data))
          } else if (result.planType === '1TP') {
            // Update third party quotes
            dispatch(updateThirdPartyQuotes(result.data))
          }
        }
      })
      
      // Force component re-render by toggling refetch state
      setIsRefetching(false)
      await new Promise(resolve => setTimeout(resolve, 100))
      
      toast.success(
        reason === 'idv_change'
          ? 'IDV updated successfully'
          : 'Coverage updated successfully',
        { id: toastId }
      )
      
    } catch (error: any) {
      console.error('❌ Failed to update quotes:', error)
      setIsRefetching(false)
      toast.error('Failed to update quotes. Please try again.', { 
        id: options.reason === 'idv_change' ? 'idv-update' : 'coverage-update' 
      })
    }
  }

  const handleBuy = (id: string) => {
    const p = plans.find((x) => x.id === id)
    if (!p) return
    try {
      const vehicle =
        typeof window !== "undefined" ? JSON.parse(window.localStorage.getItem("vehicle.selected") || "null") : null
      const payload = { 
        plan: p, 
        selectedCoverages: p.applicableCoverages || [], // Store applicable coverages for this insurer
        vehicle, 
        ts: Date.now() 
      }
      if (typeof window !== "undefined") {
        window.localStorage.setItem("selectedCheckout", JSON.stringify(payload))
      }
    } catch (_) {
      // ignore storage errors
    }
    router.push("/proposal")
  }

  // Refetch quotes on page load/refresh if not available
  useEffect(() => {
    // Only run on mount
    refetchQuotes()
  }, []) // Empty dependency array - only run once on mount

  // Check if we need to show empty state
  useEffect(() => {
    console.log('🔍 Plans page check - API plans:', apiPlans.length, 'Loading:', loading)
    console.log('🔍 Redux quotesData:', JSON.stringify(quotesData, null, 2))
    
    if (apiPlans.length === 0 && !loading && !isRefetching) {
      const hasQuotes = quotesData.comprehensive?.quotes?.length || 
                       quotesData.ownDamage?.quotes?.length || 
                       quotesData.thirdParty?.quotes?.length
      
      console.log('🔍 Has quotes?', hasQuotes)
      
      if (!hasQuotes) {
        console.warn('⚠️ No quotes available in Redux state - showing fallback message')
        // Don't show toast immediately, give time for data to load
        const timer = setTimeout(() => {
          if (apiPlans.length === 0) {
            toast.info("Fetching insurance quotes... If this persists, please go back and try again.", { id: 'no-quotes' })
          }
        }, 2000)
        return () => clearTimeout(timer)
      }
    }
  }, [apiPlans, loading, quotesData, isRefetching])

  return (
    <main className="flex flex-col h-screen overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 pattern-dots opacity-30 pointer-events-none" />
      
      {/* Background Illustrations */}
      <BackgroundIllustration variant="plans" />

      {/* Loading Overlay */}
      {(loading || isRefetching) && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <div className="bg-card border border-border/50 rounded-2xl p-8 shadow-2xl max-w-md mx-4">
            <div className="flex flex-col items-center gap-4">
              <Loader2 className="size-12 animate-spin text-primary" />
              <div className="text-center space-y-2">
                <h3 className="text-lg font-bold">Fetching Insurance Quotes</h3>
                <p className="text-sm text-muted-foreground">
                  Please wait while we get the best quotes for you...
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Fixed Header */}
      <header className="relative border-b backdrop-blur-md bg-background/80 z-50 shadow-sm flex-shrink-0">
        <div className="mx-auto max-w-screen-xl px-4 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-2 rounded-lg bg-gradient-to-br from-primary to-accent shadow-md group-hover:shadow-lg transition-all duration-300 group-hover:scale-105">
              <Shield className="size-5 text-white" aria-hidden />
            </div>
            <span className="font-bold text-lg">SureDrive</span>
          </Link>
          <nav className="text-sm">
            <Link href="/vehicle" className="font-medium underline-offset-4 hover:underline hover:text-primary transition-colors">
              My Vehicles
            </Link>
          </nav>
        </div>
      </header>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto scroll-smooth">
        <section className="relative mx-auto max-w-screen-xl px-2 sm:px-4 py-8">
          {/* Vehicle Info Bar */}
          <VehicleInfoBar />

          <div className="flex flex-col gap-4 animate-fade-in mt-6">
            {/* Header with Plan Type Filter */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
              {/* Left: Title */}
              <div className="flex-shrink-0">
                <h1 className="text-3xl md:text-4xl font-bold">
                  Insurance <span className="gradient-text">Plans</span>
                </h1>
              </div>

              {/* Right: Plan Count, Refresh Button, and Type Selector */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 border border-primary/20">
                  <Sparkles className="size-3 text-primary flex-shrink-0" />
                  <span className="text-[10px] font-bold text-primary">
                    {plans.length} {plans.length === 1 ? 'plan' : 'plans'}
                  </span>
                </div>

              {/* Plan Type Selector */}
              <div className="flex items-center gap-1.5">
                {/* All Plans */}
                <button
                  onClick={() => setPlanTypeFilter("all")}
                  className={`group relative overflow-hidden rounded-md px-2.5 py-1.5 border transition-all duration-200 ${
                    planTypeFilter === "all"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/5"
                  }`}
                >
                  <div className={`text-[11px] font-medium transition-colors duration-200 ${
                    planTypeFilter === "all" ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    All
                  </div>
                </button>

                {/* Comprehensive */}
                <button
                  onClick={() => setPlanTypeFilter("comprehensive")}
                  className={`group relative overflow-hidden rounded-md px-2.5 py-1.5 border transition-all duration-200 ${
                    planTypeFilter === "comprehensive"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/5"
                  }`}
                >
                  <div className={`text-[11px] font-medium transition-colors duration-200 ${
                    planTypeFilter === "comprehensive" ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    Comprehensive
                  </div>
                </button>

                {/* Own Damage */}
                <button
                  onClick={() => setPlanTypeFilter("own-damage")}
                  className={`group relative overflow-hidden rounded-md px-2.5 py-1.5 border transition-all duration-200 ${
                    planTypeFilter === "own-damage"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/5"
                  }`}
                >
                  <div className={`text-[11px] font-medium transition-colors duration-200 ${
                    planTypeFilter === "own-damage" ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    Own Damage
                  </div>
                </button>

                {/* Third Party */}
                <button
                  onClick={() => setPlanTypeFilter("third-party")}
                  className={`group relative overflow-hidden rounded-md px-2.5 py-1.5 border transition-all duration-200 ${
                    planTypeFilter === "third-party"
                      ? "border-primary bg-primary text-primary-foreground shadow-sm"
                      : "border-border bg-card hover:border-primary/40 hover:bg-accent/5"
                  }`}
                >
                  <div className={`text-[11px] font-medium transition-colors duration-200 ${
                    planTypeFilter === "third-party" ? "text-primary-foreground" : "text-foreground"
                  }`}>
                    Third Party
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-[320px_1fr]">
          <div className="hidden md:block">
            {/* Sidebar with IDV and Coverage Selector */}
            <div className="space-y-3">
              {/* IDV Adjustment */}
              {planTypeFilter !== "third-party" && idvRanges && selectedIDV !== null && (
                <div className="flex-shrink-0">
                  <div className="rounded-xl border border-border bg-elevated shadow-sm p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <div className="p-2 rounded-lg bg-gradient-to-br from-primary/10 to-accent/10 border border-primary/20">
                        <Calculator className="size-4 text-primary" />
                      </div>
                      <div className="flex-1">
                        <div className="text-base font-bold text-foreground">Vehicle Value</div>
                        <p className="text-[10px] text-muted-foreground leading-tight">Adjust your IDV for better coverage</p>
                      </div>
                    </div>
                    <IDVAdjustmentDialog
                      currentIDV={selectedIDV}
                      minIDV={idvRanges.min}
                      maxIDV={idvRanges.max}
                      defaultIDV={idvRanges.default}
                      selectedIDV={selectedIDV}
                      onIDVChange={async (newIDV) => {
                        setSelectedIDV(newIDV)
                        console.log('IDV changed to:', newIDV)
                        
                        // Refetch quotes with new IDV
                        await refetchQuotesWithUpdates({
                          idv: newIDV,
                          coverages: selectedCoverages,
                          reason: 'idv_change'
                        })
                      }}
                    />
                  </div>
                </div>
              )}
              
              {/* Coverage Selector */}
              <CoverageSelector
                selectedCoverages={selectedCoverages}
                onToggle={toggleCoverage}
                onClearAll={clearAllCoverages}
              />
            </div>
          </div>

          <div className="space-y-6 animate-slide-up">
            {/* Mobile Coverage Selector & IDV Adjustment */}
            <div className="md:hidden grid grid-cols-1 min-[480px]:grid-cols-2 gap-2.5 sm:gap-3">
              {/* Coverage Selector - Mobile Sheet */}
              <CoverageSelector
                selectedCoverages={selectedCoverages}
                onToggle={toggleCoverage}
                onClearAll={clearAllCoverages}
              />
              
              {/* IDV Adjustment */}
              {planTypeFilter !== "third-party" && idvRanges && selectedIDV !== null && (
                <IDVAdjustmentDialog
                  compact
                  currentIDV={selectedIDV}
                  minIDV={idvRanges.min}
                  maxIDV={idvRanges.max}
                  defaultIDV={idvRanges.default}
                  selectedIDV={selectedIDV}
                  onIDVChange={async (newIDV) => {
                    setSelectedIDV(newIDV)
                    console.log('IDV changed to:', newIDV)
                    
                    // Refetch quotes with new IDV
                    await refetchQuotesWithUpdates({
                      idv: newIDV,
                      coverages: selectedCoverages,
                      reason: 'idv_change'
                    })
                  }}
                />
              )}
            </div>

            {/* Plans Grid with Type Separators */}
            {plans.length === 0 && !loading && !isRefetching ? (
              // Empty state when no plans are available
              <NoQuotesEmptyState 
                onRetry={refetchQuotes}
                onContactSupport={() => {
                  toast.info("Contact support at support@insurance.com or call 1800-XXX-XXXX")
                }}
              />
            ) : planTypeFilter === "all" ? (
              // Grouped view with separators when showing all plans
              <div key={planTypeFilter} className="space-y-6">
                {/* Comprehensive Plans */}
                {plans.filter(p => p.planType === "comprehensive").length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 animate-fade-in">
                      <div className="flex-1 h-px bg-border" />
                      <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-blue-500/5 border border-blue-500/20">
                        <Shield className="size-3 text-blue-600" />
                        <span className="text-xs font-semibold text-blue-600">
                          Comprehensive Plans
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground">
                          ({plans.filter(p => p.planType === "comprehensive").length})
                        </span>
                      </div>
                      <div className="flex-1 h-px bg-border" />
                    </div>
                    <div className={theme.planCardLayout === "horizontal" 
                      ? "grid gap-3 grid-cols-1" 
                      : "grid gap-2 md:gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    }>
                      {plans.filter(p => p.planType === "comprehensive").map((p, idx) => (
                        <div key={p.id} className="animate-slide-right" style={{ animationDelay: `${idx * 50}ms` }}>
                          <PlanCardComponent
                            plan={p}
                            checked={selected.includes(p.id)}
                            onToggle={toggle}
                            onView={() => {}}
                            onBuy={handleBuy}
                            selectedCoverages={p.applicableCoverages || []}
                            globalCoverages={selectedCoverages}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Third-Party Plans */}
                {plans.filter(p => p.planType === "third-party").length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 animate-fade-in">
                      <div className="flex-1 h-px bg-border" />
                      <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-green-500/5 border border-green-500/20">
                        <Shield className="size-3 text-green-600" />
                        <span className="text-xs font-semibold text-green-600">
                          Third-Party Plans
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground">
                          ({plans.filter(p => p.planType === "third-party").length})
                        </span>
                      </div>
                      <div className="flex-1 h-px bg-border" />
                    </div>
                    <div className={theme.planCardLayout === "horizontal" 
                      ? "grid gap-3 grid-cols-1" 
                      : "grid gap-2 md:gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    }>
                      {plans.filter(p => p.planType === "third-party").map((p, idx) => (
                        <div key={p.id} className="animate-slide-right" style={{ animationDelay: `${idx * 50}ms` }}>
                          <PlanCardComponent
                            plan={p}
                            checked={selected.includes(p.id)}
                            onToggle={toggle}
                            onView={() => {}}
                            onBuy={handleBuy}
                            selectedCoverages={p.applicableCoverages || []}
                            globalCoverages={selectedCoverages}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Own Damage Plans */}
                {plans.filter(p => p.planType === "own-damage").length > 0 && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 animate-fade-in">
                      <div className="flex-1 h-px bg-border" />
                      <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-purple-500/5 border border-purple-500/20">
                        <Shield className="size-3 text-purple-600" />
                        <span className="text-xs font-semibold text-purple-600">
                          Own Damage Plans
                        </span>
                        <span className="text-[10px] font-medium text-muted-foreground">
                          ({plans.filter(p => p.planType === "own-damage").length})
                        </span>
                      </div>
                      <div className="flex-1 h-px bg-border" />
                    </div>
                    <div className={theme.planCardLayout === "horizontal" 
                      ? "grid gap-3 grid-cols-1" 
                      : "grid gap-2 md:gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                    }>
                      {plans.filter(p => p.planType === "own-damage").map((p, idx) => (
                        <div key={p.id} className="animate-slide-right" style={{ animationDelay: `${idx * 50}ms` }}>
                  <PlanCardComponent
                    plan={p}
                    checked={selected.includes(p.id)}
                    onToggle={toggle}
                    onView={() => {}}
                    onBuy={handleBuy}
                    selectedCoverages={p.applicableCoverages || []}
                    globalCoverages={selectedCoverages}
                  />
                </div>
              ))}
            </div>
                  </div>
                )}
              </div>
            ) : (
              // Simple grid view for filtered plans
              plans.length === 0 ? (
                <NoQuotesEmptyState 
                  planType={
                    planTypeFilter === "comprehensive" ? "Comprehensive" :
                    planTypeFilter === "third-party" ? "Third-Party" :
                    planTypeFilter === "own-damage" ? "Own Damage" : ""
                  }
                  onRetry={refetchQuotes}
                  onContactSupport={() => {
                    toast.info("Contact support at support@insurance.com or call 1800-XXX-XXXX")
                  }}
                />
              ) : (
                <div 
                  key={planTypeFilter} 
                  className={theme.planCardLayout === "horizontal" 
                    ? "grid gap-3 grid-cols-1" 
                    : "grid gap-2 md:gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  }
                >
                  {plans.map((p, idx) => (
                    <div key={p.id} className="animate-slide-right" style={{ animationDelay: `${idx * 50}ms` }}>
                      <PlanCardComponent
                        plan={p}
                        checked={selected.includes(p.id)}
                        onToggle={toggle}
                        onView={() => {}}
                        onBuy={handleBuy}
                        selectedCoverages={p.applicableCoverages || []}
                        globalCoverages={selectedCoverages}
                      />
                    </div>
                  ))}
                </div>
              )
            )}
          </div>
        </div>

        {/* Trust Section */}
        <section className="relative mx-auto max-w-screen-xl px-2 sm:px-4 py-12 mb-8">
          <div className="rounded-2xl border border-border/50 p-8 md:p-12 bg-card backdrop-blur-sm shadow-lg">
            <div className="text-center space-y-4 mb-8">
              <h2 className="text-2xl md:text-3xl font-bold">Why Trust SureDrive?</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                We work with India's most trusted insurance providers to bring you the best coverage
              </p>
            </div>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div className="space-y-2">
                <div className="text-3xl font-bold text-primary">98%</div>
                <p className="text-sm text-muted-foreground">Customer Satisfaction</p>
              </div>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-primary">24/7</div>
                <p className="text-sm text-muted-foreground">Claim Support</p>
              </div>
              <div className="space-y-2">
                <div className="text-3xl font-bold text-primary">3000+</div>
                <p className="text-sm text-muted-foreground">Network Garages</p>
              </div>
            </div>
          </div>
        </section>
        </section>
      </div>

      <CompareBar
        plans={plans}
        selectedIds={selected}
        onClear={() => setSelected([])}
        onRemove={(id) => setSelected((s) => s.filter((x) => x !== id))}
      />
    </main>
  )
}
