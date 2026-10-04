import { LoginForm } from '@/app/login/login-form'

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>
}) {
  const params = await searchParams
  return (
    <main className="mx-auto flex w-full max-w-md flex-col gap-6 p-4 py-12">
      <div>
        <h1 className="text-3xl font-bold">Sign in</h1>
        <p className="mt-2 text-muted-foreground">
          Sign in to view your orders and check out faster.
        </p>
      </div>
      <LoginForm next={params.next} initialError={params.error} />
    </main>
  )
}
