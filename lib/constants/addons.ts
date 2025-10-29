/**
 * Add-ons Configuration
 * Centralized configuration for insurance add-ons
 */

export interface AddonConfig {
  id: string
  name: string
  description: string
  price: number
  category: 'essential' | 'recommended' | 'optional'
  icon?: string
  features?: string[]
}

export const ADDONS: Record<string, AddonConfig> = {
  'zero-dep': {
    id: 'zero-dep',
    name: 'Zero Depreciation',
    description: 'Get full claim amount without depreciation deduction on parts',
    price: 1800,
    category: 'essential',
    features: [
      'No depreciation on parts',
      'Full claim settlement',
      'Covers fiber, plastic, rubber parts',
    ],
  },
  'engine-protect': {
    id: 'engine-protect',
    name: 'Engine Protection',
    description: 'Protects engine and gearbox from water damage',
    price: 1200,
    category: 'recommended',
    features: [
      'Engine damage coverage',
      'Gearbox protection',
      'Water damage coverage',
    ],
  },
  'consumables': {
    id: 'consumables',
    name: 'Consumables Cover',
    description: 'Covers cost of consumables like engine oil, nuts, bolts, etc.',
    price: 800,
    category: 'recommended',
    features: [
      'Engine oil coverage',
      'Nuts & bolts',
      'Screws & washers',
      'Grease & lubricants',
    ],
  },
  'roadside-assist': {
    id: 'roadside-assist',
    name: 'Roadside Assistance',
    description: '24/7 emergency roadside assistance',
    price: 600,
    category: 'recommended',
    features: [
      'Towing service',
      'Flat tire assistance',
      'Battery jump-start',
      'Fuel delivery',
    ],
  },
  'key-replace': {
    id: 'key-replace',
    name: 'Key Replacement',
    description: 'Covers cost of key and lock replacement',
    price: 400,
    category: 'optional',
    features: [
      'Key replacement',
      'Lock replacement',
      'Emergency locksmith',
    ],
  },
  'ncb-protect': {
    id: 'ncb-protect',
    name: 'NCB Protection',
    description: 'Protects your No Claim Bonus even after making a claim',
    price: 1000,
    category: 'essential',
    features: [
      'NCB protection',
      'One claim per year',
      'Retain discount',
    ],
  },
  'return-invoice': {
    id: 'return-invoice',
    name: 'Return to Invoice',
    description: 'Get the invoice value of your car in case of total loss',
    price: 2200,
    category: 'essential',
    features: [
      'Invoice value on total loss',
      'Covers depreciation',
      'Complete protection',
    ],
  },
  'pa-cover': {
    id: 'pa-cover',
    name: 'Personal Accident Cover',
    description: 'Enhanced personal accident cover for owner-driver',
    price: 750,
    category: 'recommended',
    features: [
      '₹15 lakhs coverage',
      'Owner-driver protection',
      'Accidental death/disability',
    ],
  },
  'daily-allowance': {
    id: 'daily-allowance',
    name: 'Daily Allowance',
    description: 'Get daily allowance when car is under repair',
    price: 500,
    category: 'optional',
    features: [
      'Daily cash benefit',
      'Transportation allowance',
      'Up to 30 days',
    ],
  },
  'tyre-protect': {
    id: 'tyre-protect',
    name: 'Tyre Protection',
    description: 'Covers damage to tyres and tubes',
    price: 900,
    category: 'optional',
    features: [
      'Tyre damage coverage',
      'Tube replacement',
      'Rim protection',
    ],
  },
}

// Helper function to get addon by ID
export function getAddonById(id: string): AddonConfig | undefined {
  return ADDONS[id]
}

// Get all addons as array
export function getAllAddons(): AddonConfig[] {
  return Object.values(ADDONS)
}

// Get addons by category
export function getAddonsByCategory(category: AddonConfig['category']): AddonConfig[] {
  return getAllAddons().filter((addon) => addon.category === category)
}

// Calculate total addon price
export function calculateAddonsPrice(addonIds: string[]): number {
  return addonIds.reduce((total, id) => {
    const addon = getAddonById(id)
    return total + (addon?.price || 0)
  }, 0)
}

