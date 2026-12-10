'use client'
import { useState, useEffect, useRef, useCallback } from 'react'
import { projectId, publicAnonKey } from '@/lib/supabase'

export interface Product {
  [key: string]: any
}

const IDB_KEY = 'cp100_products_v2'

async function getIDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !window.indexedDB) return null
  return new Promise((resolve) => {
    const req = indexedDB.open('costplus100', 2)
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains('cache')) db.createObjectStore('cache')
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => resolve(null)
  })
}

async function idbGet(key: string): Promise<any> {
  try {
    const db = await getIDB()
    if (!db) return null
    return new Promise((resolve) => {
      const tx = db.transaction('cache', 'readonly')
      const req = tx.objectStore('cache').get(key)
      req.onsuccess = () => resolve(req.result ?? null)
      req.onerror = () => resolve(null)
    })
  } catch { return null }
}

async function idbSet(key: string, value: any): Promise<void> {
  try {
    const db = await getIDB()
    if (!db) return
    return new Promise((resolve) => {
      const tx = db.transaction('cache', 'readwrite')
      tx.objectStore('cache').put(value, key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => resolve()
    })
  } catch {}
}

async function fetchChunk(url: string): Promise<Product[]> {
  const res = await fetch(url)
  if (!res.ok) throw new Error(`chunk failed: ${res.status}`)
  const blob = await res.blob()
  const stream = blob.stream().pipeThrough(new DecompressionStream('gzip'))
  const text = await new Response(stream).text()
  return JSON.parse(text)
}

// Module-level cache: persists across page navigations within the same session
let _memCache: Product[] | null = null
let _memLoading = false
let _memListeners: Array<(data: Product[]) => void> = []

export function useProducts(refreshTrigger?: number) {
  const [data, setData] = useState<Product[]>(() => _memCache ?? [])
  const [isLoading, setIsLoading] = useState(() => _memCache === null)
  const [isError, setIsError] = useState(false)
  const loadingRef = useRef(false)

  const load = useCallback(async (force = false) => {
    // If another instance is already loading, subscribe to its result
    if (_memLoading && !force) {
      _memListeners.push((d) => { setData(d); setIsLoading(false) })
      return
    }
    if (loadingRef.current && !force) return
    loadingRef.current = true
    _memLoading = true
    setIsError(false)

    try {
      // Show IDB cache immediately
      const cached = await idbGet(IDB_KEY)
      if (cached?.products?.length) {
        _memCache = cached.products
        setData(cached.products)
        setIsLoading(false)
      }

      // Fetch manifest
      const manifestRes = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-d1fbc049/products-url`,
        { headers: { Authorization: `Bearer ${publicAnonKey}` } }
      )
      if (!manifestRes.ok) throw new Error('manifest failed')
      const manifest = await manifestRes.json()

      if (!manifest.success || !manifest.chunkUrls?.length) {
        setIsLoading(false)
        return
      }

      // Check if cache is fresh
      if (!force && cached?.timestamp && manifest.timestamp) {
        const cdnTs = new Date(manifest.timestamp).getTime()
        if (cached.timestamp >= cdnTs) {
          setIsLoading(false)
          loadingRef.current = false
          return
        }
      }

      setIsLoading(true)
      const all: Product[] = []
      let done = 0

      const promises = manifest.chunkUrls.map((url: string) =>
        fetchChunk(url).then((chunk) => {
          all.push(...chunk)
          done++
          if (done === 1 || done % 5 === 0 || done === manifest.chunkUrls.length) {
            setData([...all])
            setIsLoading(false)
          }
        })
      )
      await Promise.allSettled(promises)
      const final = [...all]
      _memCache = final
      setData(final)
      setIsLoading(false)
      _memListeners.forEach(cb => cb(final))
      _memListeners = []

      // Update IDB cache
      await idbSet(IDB_KEY, { products: all, timestamp: Date.now() })
    } catch {
      setIsError(true)
      setIsLoading(false)
    } finally {
      loadingRef.current = false
      _memLoading = false
    }
  }, [])

  useEffect(() => { load() }, [refreshTrigger, load])

  return { data, isLoading, isError, refetch: () => load(true) }
}
