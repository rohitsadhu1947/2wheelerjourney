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

