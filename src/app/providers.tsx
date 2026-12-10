'use client'
import { CartProvider } from '@/context/CartContext'
import { CMSProvider } from '@/context/CMSContext'
import { Component, ReactNode } from 'react'

class ErrorBoundary extends Component<{children: ReactNode, fallback?: ReactNode}, {hasError: boolean}> {
  state = { hasError: false }
  static getDerivedStateFromError() { return { hasError: true } }
  render() { return this.state.hasError ? (this.props.fallback || null) : this.props.children }
}

export function Providers({ children, initialCMSData }: { children: ReactNode; initialCMSData?: any }) {
  return (
    <ErrorBoundary>
      <CMSProvider initialData={initialCMSData}>
        <CartProvider>{children}</CartProvider>
      </CMSProvider>
    </ErrorBoundary>
  )
}
