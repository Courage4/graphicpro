import ProductsPageContent from '@/components/pages/dashboard/products/products-page'

export default async function ProductsPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  return <ProductsPageContent businessId={businessId} />
}
