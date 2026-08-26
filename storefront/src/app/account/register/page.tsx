import Link from "next/link"
import { signup } from "@/lib/data/customer"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const { error } = await searchParams

  return (
    <main className="mx-auto max-w-sm px-6 py-12">
      <h1 className="font-display text-3xl">Create an account</h1>
      {error && (
        <p className="mt-4 text-sm text-destructive">
          Could not create account. That email may already be registered.
        </p>
      )}
      <form action={signup} className="mt-8 space-y-3">
        <div className="flex gap-3">
          <Input name="firstName" placeholder="First name" required />
          <Input name="lastName" placeholder="Last name" required />
        </div>
        <Input name="email" type="email" placeholder="Email" required />
        <Input name="password" type="password" placeholder="Password" required />
        <Button type="submit" className="w-full">
          Create account
        </Button>
      </form>
      <p className="mt-4 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/account/login" className="text-primary hover:underline">
          Sign in
        </Link>
      </p>
    </main>
  )
}
