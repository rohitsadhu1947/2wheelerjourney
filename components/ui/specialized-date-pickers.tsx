'use client'

import * as React from 'react'
import { DatePicker, type DatePickerProps } from './date-picker'

/**
 * Date of Birth Picker
 * Requirements:
 * - Year dropdown (included in base DatePicker)
 * - Manual input in DD/MM/YYYY format
 * - Max past date: 100 years from today
 * - Min past date: 18 years from today (user must be 18+)
 */
export interface DateOfBirthPickerProps extends Omit<DatePickerProps, 'fromYear' | 'toYear' | 'fromDate' | 'toDate'> {}

export function DateOfBirthPicker(props: DateOfBirthPickerProps) {
  const today = React.useMemo(() => new Date(), [])
  
  // Calculate min date (18 years ago)
  const minDate = React.useMemo(() => {
    const date = new Date(today)
    date.setFullYear(date.getFullYear() - 18)
    return date
  }, [today])
  
  // Calculate max date (100 years ago)
  const maxDate = React.useMemo(() => {
    const date = new Date(today)
    date.setFullYear(date.getFullYear() - 100)
    return date
  }, [today])

  const fromYear = today.getFullYear() - 100
  const toYear = today.getFullYear() - 18

  return (
    <DatePicker
      {...props}
      placeholder={props.placeholder || 'DD/MM/YYYY'}
      allowManualInput={true}
      fromDate={maxDate}
      toDate={minDate}
      fromYear={fromYear}
      toYear={toYear}
    />
  )
}

/**
 * Registration Date Picker
 * Requirements:
 * - Year dropdown (included in base DatePicker)
 * - Manual input in DD/MM/YYYY format
 * - Max past date: 20 years from today
 * - Allow up to today's date
 */
export interface RegistrationDatePickerProps extends Omit<DatePickerProps, 'fromYear' | 'toYear' | 'fromDate' | 'toDate'> {}

export function RegistrationDatePicker(props: RegistrationDatePickerProps) {
  const today = React.useMemo(() => new Date(), [])
  
  // Calculate max date (20 years ago)
  const maxDate = React.useMemo(() => {
    const date = new Date(today)
    date.setFullYear(date.getFullYear() - 20)
    return date
  }, [today])

  const fromYear = today.getFullYear() - 20
  const toYear = today.getFullYear()

  return (
    <DatePicker
      {...props}
      placeholder={props.placeholder || 'DD/MM/YYYY'}
      allowManualInput={true}
      fromDate={maxDate}
      toDate={today}
      fromYear={fromYear}
      toYear={toYear}
    />
  )
}

/**
 * Previous Policy Expiry Date Picker
 * Requirements:
 * - Year dropdown (included in base DatePicker)
 * - Manual input in DD/MM/YYYY format
 * - Max future date: 3 months from today
 * - Min date: vehicle registration date
 * - Max past date: vehicle registration date
 */
export interface PolicyExpiryDatePickerProps extends Omit<DatePickerProps, 'fromYear' | 'toYear' | 'fromDate' | 'toDate'> {
  registrationDate: string | Date | null
}

export function PolicyExpiryDatePicker({ registrationDate, ...props }: PolicyExpiryDatePickerProps) {
  const today = React.useMemo(() => new Date(), [])
  
  // Calculate max future date (3 months from today)
  const maxFutureDate = React.useMemo(() => {
    const date = new Date(today)
    date.setMonth(date.getMonth() + 3)
    return date
  }, [today])

  // Parse registration date
  const regDate = React.useMemo(() => {
    if (!registrationDate) return null
    if (typeof registrationDate === 'string') {
      // Try to parse the date string
      const parsed = new Date(registrationDate)
      return isNaN(parsed.getTime()) ? null : parsed
    }
    return registrationDate
  }, [registrationDate])

  const fromYear = regDate ? regDate.getFullYear() : today.getFullYear() - 20
  const toYear = maxFutureDate.getFullYear()

  return (
    <DatePicker
      {...props}
      placeholder={props.placeholder || 'DD/MM/YYYY'}
      allowManualInput={true}
      fromDate={regDate || undefined}
      toDate={maxFutureDate}
      fromYear={fromYear}
      toYear={toYear}
      error={props.error || (!regDate ? 'Registration date required first' : undefined)}
    />
  )
}

