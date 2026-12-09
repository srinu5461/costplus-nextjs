import { ProductDetail } from '@/components/page-ProductDetail'

export const dynamicParams = false
export function generateStaticParams() { return [{ slug: '_placeholder' }] }

export default function ProductDetailPage() {
  return <ProductDetail />
}
