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
    <main className="container-page py-10">
      <section className="mx-auto max-w-md rounded-md border border-border bg-white p-5 shadow-sm sm:p-6">
        <h1 className="font-display text-3xl">Create an account</h1>
        {error && (
          <p className="mt-4 text-sm text-destructive">
            Could not create account. That email may already be registered.
          </p>
        )}
        <form action={signup} className="mt-8 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              name="firstName"
              placeholder="First name"
              aria-label="First name"
              required
            />
            <Input
              name="lastName"
              placeholder="Last name"
              aria-label="Last name"
              required
            />
          </div>
          <Input
            name="email"
            type="email"
            placeholder="Email"
            aria-label="Email"
            required
          />
          <Input
            name="password"
            type="password"
            placeholder="Password"
            aria-label="Password"
            required
          />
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
      </section>
    </main>
  )
}
