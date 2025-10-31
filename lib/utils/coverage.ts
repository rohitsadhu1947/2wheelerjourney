/**
 * Coverage/Add-on Management Utilities
 * Maps API coverage codes to user-friendly display names and handles calculations
 */

// 14 User-Selectable Coverages (as per API requirements)
export const USER_SELECTABLE_COVERAGES = [
  'rimProtection',
  'consumable',
  'tyreProtection',
  'invoiceCover',
  'roadsideAssistance',
  'engineProtection',
  'zeroDep',
  'lossOfPersonalBelongings',
  'PACover',
  'llPaidDriver',
  'unnamedPaidDriver',
  'electricalAccessories',
  'nonElectricalAccessories',
  'externalBiFuelKit',
] as const

// System coverages that appear in response but are NOT user-toggleable
export const SYSTEM_COVERAGES = [
  'PACoverUnnamedPassengers',
  'llemployee',
  'tppd',
] as const

export type UserCoverageCode = typeof USER_SELECTABLE_COVERAGES[number]
export type SystemCoverageCode = typeof SYSTEM_COVERAGES[number]

// Coverage display information
export interface CoverageInfo {
  code: string
  name: string
  description: string
  category: 'protection' | 'liability' | 'accessories' | 'personal'
}

// Map coverage codes to display information
export const COVERAGE_INFO: Record<string, CoverageInfo> = {
  rimProtection: {
    code: 'rimProtection',
    name: 'Rim Protection',
    description: 'Covers damage to wheel rims',
    category: 'protection',
  },
  consumable: {
    code: 'consumable',
    name: 'Consumables Cover',
    description: 'Covers consumables like nuts, bolts, engine oil during repairs',
    category: 'protection',
  },
  tyreProtection: {
    code: 'tyreProtection',
    name: 'Tyre Protection',
    description: 'Covers damage to tyres',
    category: 'protection',
  },
  invoiceCover: {
    code: 'invoiceCover',
    name: 'Return to Invoice',
    description: 'Get invoice value in case of total loss or theft',
    category: 'protection',
  },
  roadsideAssistance: {
    code: 'roadsideAssistance',
    name: 'Roadside Assistance',
    description: '24x7 roadside assistance and towing services',
    category: 'personal',
  },
  engineProtection: {
    code: 'engineProtection',
    name: 'Engine Protection',
    description: 'Covers engine damage from water ingress or oil leakage',
    category: 'protection',
  },
  zeroDep: {
    code: 'zeroDep',
    name: 'Zero Depreciation',
    description: 'Claim full cost without depreciation deductions',
    category: 'protection',
  },
  lossOfPersonalBelongings: {
    code: 'lossOfPersonalBelongings',
    name: 'Personal Belongings Cover',
    description: 'Covers loss of personal items in the vehicle',
    category: 'personal',
  },
  PACover: {
    code: 'PACover',
    name: 'Personal Accident Cover',
    description: 'Personal accident cover for owner-driver',
    category: 'personal',
  },
  llPaidDriver: {
    code: 'llPaidDriver',
    name: 'Legal Liability - Paid Driver',
    description: 'Legal liability cover for paid driver',
    category: 'liability',
  },
  unnamedPaidDriver: {
    code: 'unnamedPaidDriver',
    name: 'Unnamed Paid Driver',
    description: 'Cover for unnamed paid driver',
    category: 'liability',
  },
  electricalAccessories: {
    code: 'electricalAccessories',
    name: 'Electrical Accessories',
    description: 'Covers electrical accessories like stereo, GPS',
    category: 'accessories',
  },
  nonElectricalAccessories: {
    code: 'nonElectricalAccessories',
    name: 'Non-Electrical Accessories',
    description: 'Covers non-electrical accessories',
    category: 'accessories',
  },
  externalBiFuelKit: {
    code: 'externalBiFuelKit',
    name: 'Bi-Fuel Kit',
    description: 'Covers external CNG/LPG kit',
    category: 'accessories',
  },
}

/**
 * Check if a coverage code is user-selectable
 */
export function isUserSelectableCoverage(code: string): boolean {
  return USER_SELECTABLE_COVERAGES.includes(code as any)
}

/**
 * Get coverage info for a code
 */
export function getCoverageInfo(code: string): CoverageInfo | null {
  return COVERAGE_INFO[code] || null
}

/**
 * Calculate base premium (without add-ons)
 */
export function calculateBasePremium(premiumBreakup: any): number {
  const basicOD = premiumBreakup?.basicODPremium || 0
  const basicTP = premiumBreakup?.basicTPPremium || 0
  const ncb = premiumBreakup?.noClaimBonus || 0
  const breakInLoading = premiumBreakup?.breakInLoading || 0

  // Base = basicOD + basicTP + NCB + breakInLoading
  // Note: NCB is usually negative (discount), so adding it reduces the total
  return basicOD + basicTP + ncb + breakInLoading
}


/**
 * Calculate total for selected coverages
 */
export function calculateCoveragesTotal(
  coverages: Array<{ coverageCode: string; coverageAmount: number }>,
  selectedCodes: string[]
): number {
  return coverages
    .filter(c => selectedCodes.includes(c.coverageCode))
    .reduce((sum, c) => sum + c.coverageAmount, 0)
}

/**
 * Calculate GST (18%)
 */
export function calculateGST(subtotal: number): number {
  return Math.round(subtotal * 0.18)
}

/**
 * Calculate final premium with selected add-ons
 */
export function calculateFinalPremium(
  premiumBreakup: any,
  selectedCoverageCodes: string[],
  premium?: number
): {
  basePremium: number
  coveragesTotal: number
  subtotal: number
  gst: number
  total: number
} {
  const basePremium = calculateBasePremium(premiumBreakup)
  const coverages = premiumBreakup?.coverages || []
  
  // Only include user-selected coverages
  const coveragesTotal = calculateCoveragesTotal(coverages, selectedCoverageCodes)
  
  const subtotal = basePremium + coveragesTotal
  const gst = calculateGST(subtotal)
  const calculatedTotal = subtotal + gst

  return {
    basePremium: Math.round(basePremium),
    coveragesTotal: Math.round(coveragesTotal),
    subtotal: Math.round(subtotal),
    gst,
    total: premium !== undefined ? premium : calculatedTotal,
  }
}

/**
 * Extract user-selectable coverages from API response
 */
export function extractUserSelectableCoverages(
  coverages: Array<{ coverageCode: string; coverageAmount: number; coverageValue: string }>
): Array<{ coverageCode: string; coverageAmount: number; coverageValue: string }> {
  return coverages.filter(c => isUserSelectableCoverage(c.coverageCode))
}

/**
 * Generate coverage array with all user-selectable coverages set to true
 * Used for dynamic-pricing mode initial fetch
 */
export function getAllCoveragesEnabled(): Array<{ coverageCode: string; coverageValue: string }> {
  return USER_SELECTABLE_COVERAGES.map(code => ({
    coverageCode: code,
    coverageValue: 'true'
  }))
}

/**
 * Generate coverage array with all user-selectable coverages set to false
 * Used for manual-fetch mode initial fetch
 */
export function getAllCoveragesDisabled(): Array<{ coverageCode: string; coverageValue: string }> {
  return USER_SELECTABLE_COVERAGES.map(code => ({
    coverageCode: code,
    coverageValue: 'false'
  }))
}

/**
 * Calculate dynamic premium with selected coverages
 * Used for dynamic-pricing mode client-side calculation
 */
export interface DynamicPremiumResult {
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

export function calculateDynamicPremium(
  plan: {
    premiumBreakup?: {
      basicODPremium?: number
      basicTPPremium?: number
      noClaimBonus?: number
      gst?: number
      coverages?: Array<{
        coverageCode: string
        coverageAmount: number
        coverageValue: string
      }>
    }
    price?: number
    insurer?: string
    insurerCode?: string
  },
  selectedCoverageCodes: string[]
): DynamicPremiumResult {
  const premiumBreakup = plan.premiumBreakup
  
  // Debug logging for troubleshooting
  const planIdentifier = plan.insurerCode || plan.insurer || 'Unknown'
  console.log(`🔍 calculateDynamicPremium called for ${planIdentifier}:`, {
    hasBreakup: !!premiumBreakup,
    basicODPremium: premiumBreakup?.basicODPremium,
    basicTPPremium: premiumBreakup?.basicTPPremium,
    noClaimBonus: premiumBreakup?.noClaimBonus,
    coveragesCount: premiumBreakup?.coverages?.length || 0,
    selectedCoverageCodes,
    fullBreakup: premiumBreakup
  })

  // Calculate base premium (OD + TP only, without any add-ons)
  const baseOD = premiumBreakup?.basicODPremium || 0
  const baseTP = premiumBreakup?.basicTPPremium || 0
  const ncbDiscount = Math.abs(premiumBreakup?.noClaimBonus || 0)
  
  // Base premium after NCB discount
  const basePremium = baseOD + baseTP - ncbDiscount
  
  console.log(`📊 ${planIdentifier} - Base calculation:`, {
    baseOD,
    baseTP,
    ncbDiscount,
    basePremium
  })

  // Get all available coverages from API response
  const availableCoverages = premiumBreakup?.coverages || []
  
  if (availableCoverages.length === 0) {
    console.warn(`⚠️ ${planIdentifier} - No coverages found in premiumBreakup!`)
  }

  // Filter and sum only the selected coverages
  const selectedCoverages: Array<{ code: string; name: string; amount: number }> = []
  let addonsTotal = 0

  selectedCoverageCodes.forEach(code => {
    const coverage = availableCoverages.find(c => c.coverageCode === code)
    if (coverage) {
      const amount = coverage.coverageAmount || 0
      selectedCoverages.push({
        code: coverage.coverageCode,
        name: COVERAGE_INFO[coverage.coverageCode]?.name || coverage.coverageCode,
        amount
      })
      addonsTotal += amount
      console.log(`  ✅ ${planIdentifier} - Found coverage ${code}: ₹${amount}`)
    } else {
      console.log(`  ❌ ${planIdentifier} - Coverage ${code} not found in available coverages`)
    }
  })

  // Calculate subtotal (base + selected add-ons)
  const subtotal = basePremium + addonsTotal

  // Calculate GST (18% of subtotal)
  const gst = Math.round(subtotal * 0.18)

  // Calculate total
  const total = subtotal + gst
  
  console.log(`💰 ${planIdentifier} - Final calculation:`, {
    basePremium,
    addonsTotal,
    selectedCount: selectedCoverages.length,
    subtotal,
    gst,
    total
  })

  return {
    basePremium,
    addonsTotal,
    subtotal,
    gst,
    total,
    selectedCoverages
  }
}

/**
 * Get base premium from plan (OD + TP without add-ons)
 * Used to display the starting price in dynamic mode
 */
export function getBasePremium(plan: {
  premiumBreakup?: {
    basicODPremium?: number
    basicTPPremium?: number
    noClaimBonus?: number
  }
}): number {
  const baseOD = plan.premiumBreakup?.basicODPremium || 0
  const baseTP = plan.premiumBreakup?.basicTPPremium || 0
  const ncbDiscount = Math.abs(plan.premiumBreakup?.noClaimBonus || 0)
  
  return baseOD + baseTP - ncbDiscount
}

