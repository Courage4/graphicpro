import CustomersPageContent from '@/components/pages/dashboard/customers/customers-page'

export default async function CustomersPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  return <CustomersPageContent businessId={businessId} />
}
