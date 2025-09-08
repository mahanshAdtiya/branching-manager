// hooks/useResolvedTheme.ts
import { useEffect, useState } from "react"
import { useTheme } from "@/providers/ThemeProvider"

export const useResolvedTheme = () => {
  const { theme } = useTheme()
  const [resolvedTheme, setResolvedTheme] = useState<"dark" | "light">("light")

  useEffect(() => {
    const getSystemTheme = () =>
      window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"

    const resolve = () => {
      setResolvedTheme(theme === "system" ? getSystemTheme() : theme)
    }

    resolve()

    if (theme === "system") {
      const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)")
      const listener = () => resolve()
      mediaQuery.addEventListener("change", listener)
      return () => mediaQuery.removeEventListener("change", listener)
    }
  }, [theme])

  return resolvedTheme
}
