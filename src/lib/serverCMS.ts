import { edgeFnBase, publicAnonKey } from './supabase'

export async function fetchServerCMSData() {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 3000) // 3s max — never block page render
    const res = await fetch(`${edgeFnBase}/homepage-data`, {
      headers: { Authorization: `Bearer ${publicAnonKey}` },
      next: { revalidate: 300 }, // Vercel caches this for 5 minutes at the edge
      signal: controller.signal,
    })
    clearTimeout(timeout)
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null // On timeout or error, page renders with client-side fallback
  }
}
