/**
 * Insurer Flow Configuration
 * Defines different workflow types for various insurance companies
 */

export type InsurerFlowType = 'ICICI_FLOW' | 'DIGIT_FLOW'

export interface InsurerFlowConfig {
  flowType: InsurerFlowType
  showCustomerPopupFirst: boolean // Show customer details popup before form
  requiresCKYCBeforePayment: boolean // Call CKYC before payment
  requiresPaymentBeforeProposal: boolean // Payment before proposal API
  requiresNSTPOnCKYCFailure: boolean // Show document upload on CKYC failure
  requiresMapTransaction: boolean // Call mapTranIdToPolicy after payment
  proposalEndpoint: string // Proposal API endpoint path
  nstpEndpoint?: string // NSTP endpoint path (if applicable)
  mapTransactionEndpoint?: string // Map transaction endpoint (if applicable)
}

export const INSURER_FLOW_CONFIGS: Record<string, InsurerFlowConfig> = {
  // ICICI Digital Flow
  // Buy Now → Customer Popup → Fill Details → Pay → Proposal API → Checkout
  ICICI_DIGITAL: {
    flowType: 'ICICI_FLOW',
    showCustomerPopupFirst: true,
    requiresCKYCBeforePayment: true, // Already handled in popup
    requiresPaymentBeforeProposal: true,
    requiresNSTPOnCKYCFailure: false,
    requiresMapTransaction: false,
    proposalEndpoint: '/motor/v2/2W/ICICI_DIGITAL/proposal',
  },

  // Digit Insurance Flow  
  // Buy Now → Fill All Details → Proposal API → CKYC STP → (NSTP if fail) → Pay → Map Transaction → Checkout
  DIGIT: {
    flowType: 'DIGIT_FLOW',
    showCustomerPopupFirst: false,
    requiresCKYCBeforePayment: true,
    requiresPaymentBeforeProposal: false,
    requiresNSTPOnCKYCFailure: true,
    requiresMapTransaction: true,
    proposalEndpoint: '/motor/v2/2W/DIGIT/proposal',
    nstpEndpoint: '/ckyc/v2/2W/nstp/DIGIT',
    mapTransactionEndpoint: '/motor/v2/2W/DIGIT/mapTranIdToPolicy',
  },

  // Future insurers can be added here with their specific flows
  // Example:
  // HDFC_ERGO: { ... },
  // BAJAJ_ALLIANZ: { ... },
}

/**
 * Get flow configuration for an insurer
 */
export function getInsurerFlow(insurerCode: string): InsurerFlowConfig | null {
  return INSURER_FLOW_CONFIGS[insurerCode] || null
}

/**
 * Check if insurer requires customer popup first
 */
export function shouldShowCustomerPopup(insurerCode: string): boolean {
  const flow = getInsurerFlow(insurerCode)
  return flow?.showCustomerPopupFirst ?? true // Default to true for safety
}

/**
 * Check if insurer requires NSTP on CKYC failure
 */
export function requiresNSTPFlow(insurerCode: string): boolean {
  const flow = getInsurerFlow(insurerCode)
  return flow?.requiresNSTPOnCKYCFailure ?? false
}

/**
 * Check if payment should come before proposal
 */
export function isPaymentBeforeProposal(insurerCode: string): boolean {
  const flow = getInsurerFlow(insurerCode)
  return flow?.requiresPaymentBeforeProposal ?? true // Default to payment first
}

