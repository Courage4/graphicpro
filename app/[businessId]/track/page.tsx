import TrackLookupPageContent from '@/components/pages/store/track/track-lookup-page'

export default async function TrackOrderLookupPage({
  params,
}: {
  params: Promise<{ businessId: string }>
}) {
  const { businessId } = await params
  return <TrackLookupPageContent businessId={businessId} />
}
