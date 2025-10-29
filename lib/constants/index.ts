/**
 * Constants Index
 * Central export for all application constants
 */

export * from './insurers'
export * from './addons'

// Application-wide constants
export const APP_NAME = 'SureDrive'
export const APP_VERSION = '1.0.0'
export const APP_DESCRIPTION = 'Modern Vehicle Insurance Platform'

// API Configuration
export const API_TIMEOUT = 30000 // 30 seconds
export const MAX_RETRIES = 3

// Pagination
export const DEFAULT_PAGE_SIZE = 10
export const MAX_PAGE_SIZE = 100

// File Upload
export const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5MB
export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'application/pdf']

// Vehicle Types
export const VEHICLE_TYPES = {
  TWO_WHEELER: 'two-wheeler',
  FOUR_WHEELER: 'four-wheeler',
  COMMERCIAL: 'commercial',
} as const

// Policy Types
export const POLICY_TYPES = {
  COMPREHENSIVE: 'comprehensive',
  THIRD_PARTY: 'third-party',
  OWN_DAMAGE: 'own-damage',
} as const

// Payment Status
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  COMPLETED: 'completed',
  FAILED: 'failed',
  REFUNDED: 'refunded',
} as const

// Policy Status
export const POLICY_STATUS = {
  DRAFT: 'draft',
  ACTIVE: 'active',
  EXPIRED: 'expired',
  CANCELLED: 'cancelled',
  RENEWED: 'renewed',
} as const

// Claim Status
export const CLAIM_STATUS = {
  INITIATED: 'initiated',
  UNDER_REVIEW: 'under-review',
  APPROVED: 'approved',
  REJECTED: 'rejected',
  SETTLED: 'settled',
} as const

// ID Types
export const ID_TYPES = [
  { value: 'pan', label: 'PAN Number' },
  { value: 'aadhaar', label: 'Aadhaar Number' },
  { value: 'passport', label: 'Passport' },
  { value: 'voter-id', label: 'Voter ID' },
] as const

// Relationships (for nominee)
export const RELATIONSHIPS = [
  { value: 'spouse', label: 'Spouse' },
  { value: 'parent', label: 'Parent' },
  { value: 'child', label: 'Child' },
  { value: 'sibling', label: 'Sibling' },
  { value: 'other', label: 'Other' },
] as const

// Date Formats
export const DATE_FORMAT = 'yyyy-MM-dd'
export const DISPLAY_DATE_FORMAT = 'dd MMM yyyy'
export const DATETIME_FORMAT = 'yyyy-MM-dd HH:mm:ss'

// Currency
export const CURRENCY = 'INR'
export const CURRENCY_SYMBOL = '₹'

// GST Rate
export const GST_RATE = 0.18 // 18%

// Error Messages
export const ERROR_MESSAGES = {
  GENERIC: 'Something went wrong. Please try again.',
  NETWORK: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  VALIDATION: 'Please check your input and try again.',
  NOT_FOUND: 'The requested resource was not found.',
  SERVER_ERROR: 'Server error. Please try again later.',
} as const

// Success Messages
export const SUCCESS_MESSAGES = {
  VEHICLE_SAVED: 'Vehicle details saved successfully',
  PLAN_SELECTED: 'Plan selected successfully',
  PROPOSAL_SUBMITTED: 'Proposal submitted successfully',
  PAYMENT_COMPLETED: 'Payment completed successfully',
  POLICY_GENERATED: 'Policy generated successfully',
} as const

