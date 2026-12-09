'use client'
import { useState, useEffect, createContext, useContext, useCallback } from 'react'

export interface CartItem {
  product: any
  quantity: number
}

interface CartContextType {
  items: CartItem[]
  addToCart: (product: any, qty?: number) => void
  removeFromCart: (sku: string) => void
  updateQty: (sku: string, qty: number) => void
  clearCart: () => void
  total: number
  count: number
}

import { createContext as rc } from 'react'
export const CartContext = rc<CartContextType | null>(null)

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}

export function useCartState(): CartContextType {
  const [items, setItems] = useState<CartItem[]>([])

  useEffect(() => {
    try {
      const saved = localStorage.getItem('cp100_cart')
      if (saved) setItems(JSON.parse(saved))
    } catch {}
  }, [])

  useEffect(() => {
    try { localStorage.setItem('cp100_cart', JSON.stringify(items)) } catch {}
  }, [items])

  const getSku = (p: any) => p.sku || p.code || p.id || ''

  const addToCart = useCallback((product: any, qty = 1) => {
    setItems(prev => {
      const sku = getSku(product)
      const idx = prev.findIndex(i => getSku(i.product) === sku)
      if (idx >= 0) {
        const next = [...prev]
        next[idx] = { ...next[idx], quantity: next[idx].quantity + qty }
        return next
      }
      return [...prev, { product, quantity: qty }]
    })
  }, [])

  const removeFromCart = useCallback((sku: string) => {
    setItems(prev => prev.filter(i => getSku(i.product) !== sku))
  }, [])

  const updateQty = useCallback((sku: string, qty: number) => {
    if (qty <= 0) { removeFromCart(sku); return }
    setItems(prev => prev.map(i => getSku(i.product) === sku ? { ...i, quantity: qty } : i))
  }, [removeFromCart])

  const clearCart = useCallback(() => setItems([]), [])

  const total = items.reduce((s, i) => s + (parseFloat(i.product.price || 0) * i.quantity), 0)
  const count = items.reduce((s, i) => s + i.quantity, 0)

  return { items, addToCart, removeFromCart, updateQty, clearCart, total, count }
}
