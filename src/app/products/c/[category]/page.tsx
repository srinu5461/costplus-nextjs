import { Suspense } from 'react'
import { Products } from '@/components/page-Products'

export const dynamicParams = false
export function generateStaticParams() { return [{ category: '_placeholder' }] }

export default function CategoryProductsPage() {
  return <Suspense><Products /></Suspense>
}
