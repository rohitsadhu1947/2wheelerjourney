/**
 * Insurers Configuration
 * Centralized mapping of insurer names to their logo paths and metadata
 */

export interface InsurerConfig {
  id: string
  name: string
  displayName: string
  logo: string
  claimSupport: string
  settlementRatio: number
  website?: string
  phone?: string
}

export const INSURERS: Record<string, InsurerConfig> = {
  'icici-lombard': {
    id: 'icici-lombard',
    name: 'ICICI Lombard',
    displayName: 'ICICI Lombard General Insurance',
    logo: '/insurers/icici-lombard.jpg',
    claimSupport: '24/7',
    settlementRatio: 96.5,
    website: 'https://www.icicilombard.com',
    phone: '1800-2222-666',
  },
  'hdfc-ergo': {
    id: 'hdfc-ergo',
    name: 'HDFC ERGO',
    displayName: 'HDFC ERGO General Insurance',
    logo: '/insurers/hdfc-ergo.jpg',
    claimSupport: '24/7',
    settlementRatio: 95.2,
    website: 'https://www.hdfcergo.com',
    phone: '1800-2700-700',
  },
  'bajaj-allianz': {
    id: 'bajaj-allianz',
    name: 'Bajaj Allianz',
    displayName: 'Bajaj Allianz General Insurance',
    logo: '/insurers/bajaj-allianz.jpg',
    claimSupport: '24/7',
    settlementRatio: 94.8,
    website: 'https://www.bajajallianz.com',
    phone: '1800-209-5858',
  },
  'tata-aig': {
    id: 'tata-aig',
    name: 'Tata AIG',
    displayName: 'Tata AIG General Insurance',
    logo: '/insurers/tata-aig.jpg',
    claimSupport: '24/7',
    settlementRatio: 93.5,
    website: 'https://www.tataaig.com',
    phone: '1800-266-7780',
  },
  'reliance-general': {
    id: 'reliance-general',
    name: 'Reliance General',
    displayName: 'Reliance General Insurance',
    logo: '/insurers/reliance-general.jpg',
    claimSupport: '24/7',
    settlementRatio: 92.8,
    website: 'https://www.reliancegeneral.co.in',
    phone: '1800-3009-3009',
  },
  'sbi-general': {
    id: 'sbi-general',
    name: 'SBI General',
    displayName: 'SBI General Insurance',
    logo: '/insurers/sbi-general.jpg',
    claimSupport: '24/7',
    settlementRatio: 91.5,
    website: 'https://www.sbigeneral.in',
    phone: '1800-22-1111',
  },
  'new-india': {
    id: 'new-india',
    name: 'New India Assurance',
    displayName: 'The New India Assurance Co. Ltd.',
    logo: '/insurers/new-india.jpg',
    claimSupport: '24/7',
    settlementRatio: 90.2,
    website: 'https://www.newindia.co.in',
    phone: '1800-209-1415',
  },
  'royal-sundaram': {
    id: 'royal-sundaram',
    name: 'Royal Sundaram',
    displayName: 'Royal Sundaram General Insurance',
    logo: '/insurers/royal-sundaram.jpg',
    claimSupport: '24/7',
    settlementRatio: 89.5,
    website: 'https://www.royalsundaram.in',
    phone: '1800-568-9999',
  },
}

// Helper function to get insurer by name (case-insensitive)
export function getInsurerByName(name: string): InsurerConfig | undefined {
  const normalizedName = name.toLowerCase().replace(/\s+/g, '-')
  return INSURERS[normalizedName] || Object.values(INSURERS).find(
    (insurer) => insurer.name.toLowerCase() === name.toLowerCase()
  )
}

// Helper function to get insurer logo
export function getInsurerLogo(insurerName: string): string {
  const insurer = getInsurerByName(insurerName)
  return insurer?.logo || '/insurer-logo.jpg' // Fallback to default logo
}

// Get all insurers as array
export function getAllInsurers(): InsurerConfig[] {
  return Object.values(INSURERS)
}

// Get insurers sorted by settlement ratio
export function getInsurersByRating(): InsurerConfig[] {
  return getAllInsurers().sort((a, b) => b.settlementRatio - a.settlementRatio)
}

