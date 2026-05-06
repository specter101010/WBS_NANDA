import { useState, useEffect } from 'react'

/**
 * useDarkMode — toggle dark mode & persist ke localStorage
 * Otomatis baca preferensi sistem (prefers-color-scheme) saat pertama load
 */
export const useDarkMode = () => {
  const [isDark, setIsDark] = useState(() => {
    // Cek localStorage dulu
    const saved = localStorage.getItem('wbs_theme')
    if (saved) return saved === 'dark'
    // Fallback ke preferensi OS
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    const root = document.documentElement
    if (isDark) {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
    localStorage.setItem('wbs_theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggle = () => setIsDark(v => !v)
  const setDark  = () => setIsDark(true)
  const setLight = () => setIsDark(false)

  return { isDark, toggle, setDark, setLight }
}
