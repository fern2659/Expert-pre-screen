import type { PreScreen } from "./types"

const STORAGE_KEY = "expert-screener-data"

export function getPreScreens(): PreScreen[] {
  if (typeof window === "undefined") return []

  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

export function savePreScreen(preScreen: PreScreen): void {
  if (typeof window === "undefined") return

  const preScreens = getPreScreens()
  const existingIndex = preScreens.findIndex((p) => p.id === preScreen.id)

  if (existingIndex >= 0) {
    preScreens[existingIndex] = preScreen
  } else {
    preScreens.push(preScreen)
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(preScreens))
}

export function getPreScreen(id: string): PreScreen | null {
  const preScreens = getPreScreens()
  return preScreens.find((p) => p.id === id) || null
}

export function deletePreScreen(id: string): void {
  if (typeof window === "undefined") return

  const preScreens = getPreScreens().filter((p) => p.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(preScreens))
}
