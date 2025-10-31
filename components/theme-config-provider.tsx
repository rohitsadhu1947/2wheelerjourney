"use client"

import React, { createContext, useContext, useEffect, useState } from "react"

export type ThemeConfig = {
  // Colors
  primaryColor: string
  accentColor: string
  successColor: string
  warningColor: string
  destructiveColor: string
  
  // Typography
  fontFamily: string
  headingFontFamily: string
  
  // Border Radius
  borderRadius: string
  
  // Dark Mode
  darkMode: boolean
  
  // Plan Card Layout
  planCardLayout: "vertical" | "horizontal"
  
  // Coverage/Add-on Management Mode
  coverageMode: "manual-fetch" | "dynamic-pricing"
}

const defaultTheme: ThemeConfig = {
  primaryColor: "#0ea5e9",
  accentColor: "#06b6d4",
  successColor: "#10b981",
  warningColor: "#f59e0b",
  destructiveColor: "#ef4444",
  fontFamily: "var(--font-geist-sans)",
  headingFontFamily: "var(--font-geist-sans)",
  borderRadius: "0.5rem", // Medium
  darkMode: false,
  planCardLayout: "vertical",
  coverageMode: "manual-fetch", // Default to current behavior
}

type ThemeContextType = {
  theme: ThemeConfig
  updateTheme: (updates: Partial<ThemeConfig>) => void
  resetTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeConfigProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<ThemeConfig>(defaultTheme)
  const [mounted, setMounted] = useState(false)

  // Load theme from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("suredrive-theme")
    if (stored) {
      try {
        const parsedTheme = JSON.parse(stored)
        setTheme({ ...defaultTheme, ...parsedTheme })
      } catch (e) {
        console.error("Failed to parse theme", e)
      }
    }
    setMounted(true)
  }, [])

  // Apply theme to CSS variables
  useEffect(() => {
    if (!mounted) return

    const root = document.documentElement

    // Apply colors
    root.style.setProperty("--primary", theme.primaryColor)
    root.style.setProperty("--accent", theme.accentColor)
    root.style.setProperty("--color-success", theme.successColor)
    root.style.setProperty("--color-warning", theme.warningColor)
    root.style.setProperty("--destructive", theme.destructiveColor)

    // Apply border radius
    root.style.setProperty("--radius", theme.borderRadius)

    // Apply fonts
    root.style.setProperty("--font-sans", theme.fontFamily)

    // Apply dark mode
    if (theme.darkMode) {
      root.classList.add("dark")
    } else {
      root.classList.remove("dark")
    }

    // Save to localStorage
    localStorage.setItem("suredrive-theme", JSON.stringify(theme))
  }, [theme, mounted])

  const updateTheme = (updates: Partial<ThemeConfig>) => {
    setTheme((prev) => ({ ...prev, ...updates }))
  }

  const resetTheme = () => {
    setTheme(defaultTheme)
    localStorage.removeItem("suredrive-theme")
  }

  return (
    <ThemeContext.Provider value={{ theme, updateTheme, resetTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useThemeConfig() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useThemeConfig must be used within ThemeConfigProvider")
  }
  return context
}

