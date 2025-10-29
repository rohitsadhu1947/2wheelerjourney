/**
 * Date Utility Functions
 * All dates in the application use IST (UTC+5:30) timezone
 * Display format: DD-MM-YYYY or DD/MM/YYYY
 * Storage format: YYYY-MM-DD (ISO 8601 date part only)
 */

const IST_TIMEZONE = 'Asia/Kolkata' // UTC+5:30

/**
 * Parse various date formats and convert to IST Date object
 */
export function parseDate(dateStr: string | undefined | null): Date | null {
  if (!dateStr || dateStr.trim() === '') return null

  try {
    // Handle DD/MM/YYYY format
    if (dateStr.includes('/')) {
      const parts = dateStr.split('/')
      if (parts.length === 3) {
        const day = parseInt(parts[0], 10)
        const month = parseInt(parts[1], 10) - 1 // JS months are 0-indexed
        const year = parseInt(parts[2], 10)
        
        // Create date in IST
        const date = new Date(year, month, day, 12, 0, 0) // Use noon to avoid DST issues
        return isNaN(date.getTime()) ? null : date
      }
    }

    // Handle DD-MM-YYYY format
    if (dateStr.includes('-') && !dateStr.startsWith('19') && !dateStr.startsWith('20')) {
      const parts = dateStr.split('-')
      if (parts.length === 3 && parts[0].length <= 2) {
        const day = parseInt(parts[0], 10)
        const month = parseInt(parts[1], 10) - 1
        const year = parseInt(parts[2], 10)
        
        const date = new Date(year, month, day, 12, 0, 0)
        return isNaN(date.getTime()) ? null : date
      }
    }

    // Handle YYYY-MM-DD format (ISO date)
    if (dateStr.match(/^\d{4}-\d{2}-\d{2}/)) {
      const parts = dateStr.split('T')[0].split('-')
      const year = parseInt(parts[0], 10)
      const month = parseInt(parts[1], 10) - 1
      const day = parseInt(parts[2], 10)
      
      const date = new Date(year, month, day, 12, 0, 0)
      return isNaN(date.getTime()) ? null : date
    }

    // Try parsing as ISO string
    const date = new Date(dateStr)
    return isNaN(date.getTime()) ? null : date
  } catch (error) {
    console.warn('Failed to parse date:', dateStr, error)
    return null
  }
}

/**
 * Format date to DD-MM-YYYY (with hyphen)
 */
export function formatDateDash(date: Date | string | null | undefined): string {
  if (!date) return '-'

  try {
    const dateObj = typeof date === 'string' ? parseDate(date) : date
    if (!dateObj) return '-'

    const day = dateObj.getDate().toString().padStart(2, '0')
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0')
    const year = dateObj.getFullYear()

    return `${day}-${month}-${year}`
  } catch (error) {
    console.warn('Failed to format date:', date, error)
    return '-'
  }
}

/**
 * Format date to DD/MM/YYYY (with slash)
 */
export function formatDateSlash(date: Date | string | null | undefined): string {
  if (!date) return '-'

  try {
    const dateObj = typeof date === 'string' ? parseDate(date) : date
    if (!dateObj) return '-'

    const day = dateObj.getDate().toString().padStart(2, '0')
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0')
    const year = dateObj.getFullYear()

    return `${day}/${month}/${year}`
  } catch (error) {
    console.warn('Failed to format date:', date, error)
    return '-'
  }
}

/**
 * Format date for display with month name: DD MMM YYYY
 */
export function formatDateDisplay(date: Date | string | null | undefined): string {
  if (!date) return '-'

  try {
    const dateObj = typeof date === 'string' ? parseDate(date) : date
    if (!dateObj) return '-'

    return dateObj.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      timeZone: IST_TIMEZONE,
    })
  } catch (error) {
    console.warn('Failed to format date for display:', date, error)
    return '-'
  }
}

/**
 * Convert date to YYYY-MM-DD format for storage/API
 */
export function toISODate(date: Date | string | null | undefined): string {
  if (!date) return ''

  try {
    const dateObj = typeof date === 'string' ? parseDate(date) : date
    if (!dateObj) return ''

    const year = dateObj.getFullYear()
    const month = (dateObj.getMonth() + 1).toString().padStart(2, '0')
    const day = dateObj.getDate().toString().padStart(2, '0')

    return `${year}-${month}-${day}`
  } catch (error) {
    console.warn('Failed to convert to ISO date:', date, error)
    return ''
  }
}

/**
 * Get current date in IST timezone
 */
export function getCurrentDateIST(): Date {
  // Get current time in IST
  const now = new Date()
  const istTime = new Date(now.toLocaleString('en-US', { timeZone: IST_TIMEZONE }))
  return istTime
}

/**
 * Get current date as DD-MM-YYYY string
 */
export function getCurrentDateDash(): string {
  return formatDateDash(getCurrentDateIST())
}

/**
 * Get current date as DD/MM/YYYY string
 */
export function getCurrentDateSlash(): string {
  return formatDateSlash(getCurrentDateIST())
}

/**
 * Get current date as YYYY-MM-DD string
 */
export function getCurrentDateISO(): string {
  return toISODate(getCurrentDateIST())
}

/**
 * Calculate days between two dates
 */
export function daysBetween(date1: Date | string, date2: Date | string): number {
  const d1 = typeof date1 === 'string' ? parseDate(date1) : date1
  const d2 = typeof date2 === 'string' ? parseDate(date2) : date2

  if (!d1 || !d2) return 0

  const diffTime = d2.getTime() - d1.getTime()
  return Math.floor(diffTime / (1000 * 60 * 60 * 24))
}

/**
 * Check if a date is in the past
 */
export function isPast(date: Date | string | null | undefined): boolean {
  if (!date) return true

  const dateObj = typeof date === 'string' ? parseDate(date) : date
  if (!dateObj) return true

  const today = getCurrentDateIST()
  today.setHours(0, 0, 0, 0)
  dateObj.setHours(0, 0, 0, 0)

  return dateObj < today
}

/**
 * Check if a date is in the future
 */
export function isFuture(date: Date | string | null | undefined): boolean {
  if (!date) return false

  const dateObj = typeof date === 'string' ? parseDate(date) : date
  if (!dateObj) return false

  const today = getCurrentDateIST()
  today.setHours(0, 0, 0, 0)
  dateObj.setHours(0, 0, 0, 0)

  return dateObj > today
}

/**
 * Add days to a date
 */
export function addDays(date: Date | string, days: number): Date {
  const dateObj = typeof date === 'string' ? parseDate(date) : date
  if (!dateObj) return getCurrentDateIST()

  const result = new Date(dateObj)
  result.setDate(result.getDate() + days)
  return result
}

/**
 * Add months to a date
 */
export function addMonths(date: Date | string, months: number): Date {
  const dateObj = typeof date === 'string' ? parseDate(date) : date
  if (!dateObj) return getCurrentDateIST()

  const result = new Date(dateObj)
  result.setMonth(result.getMonth() + months)
  return result
}

/**
 * Add years to a date
 */
export function addYears(date: Date | string, years: number): Date {
  const dateObj = typeof date === 'string' ? parseDate(date) : date
  if (!dateObj) return getCurrentDateIST()

  const result = new Date(dateObj)
  result.setFullYear(result.getFullYear() + years)
  return result
}

/**
 * Validate date string format (DD-MM-YYYY or DD/MM/YYYY)
 */
export function isValidDateFormat(dateStr: string): boolean {
  if (!dateStr) return false

  // Check DD-MM-YYYY format
  const dashPattern = /^(0[1-9]|[12][0-9]|3[01])-(0[1-9]|1[0-2])-(\d{4})$/
  if (dashPattern.test(dateStr)) return true

  // Check DD/MM/YYYY format
  const slashPattern = /^(0[1-9]|[12][0-9]|3[01])\/(0[1-9]|1[0-2])\/(\d{4})$/
  if (slashPattern.test(dateStr)) return true

  return false
}

/**
 * Convert API date (DD/MM/YYYY) to storage format (YYYY-MM-DD)
 */
export function apiDateToISO(apiDate: string | null | undefined): string {
  if (!apiDate) return ''
  
  const parsed = parseDate(apiDate)
  return toISODate(parsed)
}

/**
 * Convert storage date (YYYY-MM-DD) to display format (DD-MM-YYYY)
 */
export function isoToDisplayDash(isoDate: string | null | undefined): string {
  if (!isoDate) return '-'
  
  const parsed = parseDate(isoDate)
  return formatDateDash(parsed)
}

/**
 * Convert storage date (YYYY-MM-DD) to display format (DD/MM/YYYY)
 */
export function isoToDisplaySlash(isoDate: string | null | undefined): string {
  if (!isoDate) return '-'
  
  const parsed = parseDate(isoDate)
  return formatDateSlash(parsed)
}

/**
 * Format date for HTML date input (YYYY-MM-DD)
 */
export function toInputDate(date: Date | string | null | undefined): string {
  return toISODate(date)
}

/**
 * Parse HTML date input value to Date object
 */
export function fromInputDate(value: string): Date | null {
  if (!value) return null
  return parseDate(value)
}

