import Link from "next/link"
import { login } from "@/lib/data/customer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="mx-auto max-w-sm px-6 py-12">
      <h1 className="font-display text-3xl">Sign in</h1>
      {error && (
        <p className="mt-4 text-sm text-destructive">
          Invalid email or password.
        </p>
      )}
      <form action={login} className="mt-8 space-y-3">
        <Input name="email" type="email" placeholder="Email" required />
        <Input name="password" type="password" placeholder="Password" required />
        <Button type="submit" className="w-full">
          Sign in
        </Button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/account/register" className="text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </main>
  )
}
