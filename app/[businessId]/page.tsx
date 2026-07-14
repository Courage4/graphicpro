import StorePageContent from '@/components/pages/store/store-page'

export default async function BusinessPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  return <StorePageContent businessId={businessId} />
}
