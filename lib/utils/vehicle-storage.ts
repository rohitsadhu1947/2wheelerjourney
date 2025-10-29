/**
 * Vehicle Storage Utilities
 * Centralized functions for storing and retrieving vehicle data from localStorage
 */

export interface StoredVehicleAPIData {
  timestamp: string
  regNumber: string
  rawData: any
  fullResponse: any
  vehicleDetails?: {
    make: string
    model: string
    variant: string
    rtoCode: {
      internalName: string
      displayName: string
    }
    dateOfRegistration: string
    registrationNo: string
    engineNo: string
    chassisNo: string
    manufactureDate: string
    financierName?: string
    newVehicle: boolean
    vehicleType: string
  }
  previousPolicyDetails?: {
    applicablePlanTypes: Array<{
      internalName: string
      displayName: string
    }>
    insurerCode: string
    validTill: string
    hasFiledClaim: string
    tpExpiryDate: string
    odExpiryDate: string
    policyNumber: string
    applicableNoClaimBonus: Array<{
      internalName: string
      displayName: string
    }>
    recommendedPlanType: {
      internalName: string
      displayName: string
    }
    suggestedNoClaimBonus: {
      internalName: string
      displayName: string
    }
  }
  customerDetails?: {
    title: string
    fullName: string
    mobileNumber: string
    pincode: string
    emailId: string
    address1: string
    address2: string
    customerType: string
    gender: string
    dobOrDoi: string
    city: string
    state: string
  }
  nomineeDetails?: {
    nomineeName: string
    nomineeDOB: string
    relationshipWithNominee: string
    nomineeGender: string
    appointeeName: string
    nomineeRelationshipWithAppointee: string
  }
  newInsuranceDetails?: {
    applicablePlanTypes: Array<{
      internalName: string
      displayName: string
    }>
    recommendedPlanType: {
      internalName: string
      displayName: string
    }
  }
}

/**
 * Store vehicle API data in localStorage
 */
export function storeVehicleAPIData(regNumber: string, data: StoredVehicleAPIData): void {
  try {
    const key = `vehicle.api.${regNumber.toUpperCase()}`
    localStorage.setItem(key, JSON.stringify(data))
    console.log(`✅ Stored API data for vehicle: ${regNumber}`)
  } catch (error) {
    console.error('❌ Failed to store vehicle API data:', error)
  }
}

/**
 * Retrieve vehicle API data from localStorage
 */
export function getVehicleAPIData(regNumber: string): StoredVehicleAPIData | null {
  try {
    const key = `vehicle.api.${regNumber.toUpperCase()}`
    const data = localStorage.getItem(key)
    if (data) {
      return JSON.parse(data)
    }
    return null
  } catch (error) {
    console.error('❌ Failed to retrieve vehicle API data:', error)
    return null
  }
}

/**
 * Get previous policy details for a vehicle
 */
export function getPreviousPolicyDetails(regNumber: string) {
  const apiData = getVehicleAPIData(regNumber)
  return apiData?.previousPolicyDetails || null
}

/**
 * Get customer details for a vehicle
 */
export function getCustomerDetails(regNumber: string) {
  const apiData = getVehicleAPIData(regNumber)
  return apiData?.customerDetails || null
}

/**
 * Get vehicle details for a vehicle
 */
export function getVehicleDetails(regNumber: string) {
  const apiData = getVehicleAPIData(regNumber)
  return apiData?.vehicleDetails || null
}

/**
 * Get nominee details for a vehicle
 */
export function getNomineeDetails(regNumber: string) {
  const apiData = getVehicleAPIData(regNumber)
  return apiData?.nomineeDetails || null
}

/**
 * Get new insurance details (applicable plan types, recommendations)
 */
export function getNewInsuranceDetails(regNumber: string) {
  const apiData = getVehicleAPIData(regNumber)
  return apiData?.newInsuranceDetails || null
}

/**
 * Get suggested NCB (No Claim Bonus) for a vehicle
 */
export function getSuggestedNCB(regNumber: string): number {
  const apiData = getVehicleAPIData(regNumber)
  const suggestedNCB = apiData?.previousPolicyDetails?.suggestedNoClaimBonus?.internalName
  return suggestedNCB ? parseInt(suggestedNCB) : 0
}

/**
 * Get recommended plan type for a vehicle
 */
export function getRecommendedPlanType(regNumber: string): string | null {
  const apiData = getVehicleAPIData(regNumber)
  return apiData?.previousPolicyDetails?.recommendedPlanType?.internalName || 
         apiData?.newInsuranceDetails?.recommendedPlanType?.internalName || 
         null
}

/**
 * Get applicable plan types for a vehicle
 */
export function getApplicablePlanTypes(regNumber: string) {
  const apiData = getVehicleAPIData(regNumber)
  return apiData?.previousPolicyDetails?.applicablePlanTypes || 
         apiData?.newInsuranceDetails?.applicablePlanTypes || 
         []
}

/**
 * Check if vehicle has filed a claim
 */
export function hasFiledClaim(regNumber: string): boolean {
  const apiData = getVehicleAPIData(regNumber)
  return apiData?.previousPolicyDetails?.hasFiledClaim === 'true'
}

/**
 * Get all stored vehicle API data keys
 */
export function getAllStoredVehicles(): string[] {
  const vehicles: string[] = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (key?.startsWith('vehicle.api.')) {
        const regNumber = key.replace('vehicle.api.', '')
        vehicles.push(regNumber)
      }
    }
  } catch (error) {
    console.error('❌ Failed to get stored vehicles:', error)
  }
  return vehicles
}

/**
 * Clear vehicle API data
 */
export function clearVehicleAPIData(regNumber: string): void {
  try {
    const key = `vehicle.api.${regNumber.toUpperCase()}`
    localStorage.removeItem(key)
    console.log(`✅ Cleared API data for vehicle: ${regNumber}`)
  } catch (error) {
    console.error('❌ Failed to clear vehicle API data:', error)
  }
}

/**
 * Clear all vehicle API data
 */
export function clearAllVehicleAPIData(): void {
  try {
    const vehicles = getAllStoredVehicles()
    vehicles.forEach(regNumber => clearVehicleAPIData(regNumber))
    console.log(`✅ Cleared API data for ${vehicles.length} vehicles`)
  } catch (error) {
    console.error('❌ Failed to clear all vehicle API data:', error)
  }
}

/**
 * Get the complete raw API response
 */
export function getRawAPIResponse(regNumber: string) {
  const apiData = getVehicleAPIData(regNumber)
  return apiData?.fullResponse || null
}

/**
 * Check if API data exists for a vehicle
 */
export function hasAPIData(regNumber: string): boolean {
  return getVehicleAPIData(regNumber) !== null
}

/**
 * Get API data age in milliseconds
 */
export function getAPIDataAge(regNumber: string): number | null {
  const apiData = getVehicleAPIData(regNumber)
  if (!apiData?.timestamp) return null
  
  const timestamp = new Date(apiData.timestamp).getTime()
  const now = Date.now()
  return now - timestamp
}

/**
 * Check if API data is stale (older than specified hours)
 */
export function isAPIDataStale(regNumber: string, maxAgeHours: number = 24): boolean {
  const age = getAPIDataAge(regNumber)
  if (age === null) return true
  
  const maxAgeMs = maxAgeHours * 60 * 60 * 1000
  return age > maxAgeMs
}

