import { edgeFnBase, publicAnonKey } from './supabase'

export async function fetchServerCMSData() {
  try {
    const res = await fetch(`${edgeFnBase}/homepage-data`, {
      headers: { Authorization: `Bearer ${publicAnonKey}` },
      next: { revalidate: 300 }, // Vercel caches this for 5 minutes at the edge
    })
    if (!res.ok) return null
    return await res.json()
  } catch {
    return null
  }
}
