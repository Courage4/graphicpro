import NewProductPageContent from '@/components/pages/dashboard/products/new-product-page'

export default async function NewProductPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  return <NewProductPageContent businessId={businessId} />
}
