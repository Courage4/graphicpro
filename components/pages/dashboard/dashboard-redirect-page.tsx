import RegisterBusinessForm from '@/components/register-business-form'

export default function DashboardRedirectPage() {
  return (
    <div className="min-h-screen bg-background">
      <nav className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <h1 className="text-2xl font-bold">GraphicPro</h1>
        </div>
      </nav>
      <div className="mx-auto max-w-md px-4 py-20">
        <h1 className="text-3xl font-bold mb-2">Create Your Business</h1>
        <p className="text-muted-foreground mb-8">Set up your first business to get started with GraphicPro</p>
        <RegisterBusinessForm />
      </div>
    </div>
  )
}
