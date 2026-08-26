import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Separator } from "@/components/ui/separator"
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card"

const swatches = [
  { name: "background", varName: "--background" },
  { name: "card / surface", varName: "--card" },
  { name: "border", varName: "--border" },
  { name: "muted", varName: "--muted" },
  { name: "foreground", varName: "--foreground" },
  { name: "muted-foreground", varName: "--muted-foreground" },
  { name: "primary (brand accent)", varName: "--primary" },
]

export default function StyleGuidePage() {
  return (
    <main className="mx-auto max-w-4xl px-6 py-16">
      <p className="text-sm text-muted-foreground">Autoroq / Design system</p>
      <h1 className="mt-2 font-display text-5xl">Style guide</h1>
      <p className="mt-4 max-w-xl text-muted-foreground">
        Typography, color, and component primitives locked in before any
        commerce pages are built — reviewed in isolation here first.
      </p>

      <Separator className="my-12" />

      <section>
        <h2 className="font-display text-2xl">Typography</h2>
        <div className="mt-6 space-y-6">
          <h1 className="font-display text-6xl">Fraunces display</h1>
          <h2 className="font-display text-4xl">Section heading, 4xl</h2>
          <h3 className="font-display text-2xl">Subsection heading, 2xl</h3>
          <p className="max-w-xl font-sans text-base text-foreground">
            Manrope body copy. Engineered for people who take their vehicles
            seriously — every part chosen for fit, finish, and longevity.
          </p>
          <p className="max-w-xl font-sans text-sm text-muted-foreground">
            Muted supporting text, used for captions and secondary detail.
          </p>
        </div>
      </section>

      <Separator className="my-12" />

      <section>
        <h2 className="font-display text-2xl">Color</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {swatches.map((s) => (
            <div key={s.name}>
              <div
                className="h-16 rounded-md ring-1 ring-border"
                style={{ background: `var(${s.varName})` }}
              />
              <p className="mt-2 text-xs text-muted-foreground">{s.name}</p>
            </div>
          ))}
        </div>
      </section>

      <Separator className="my-12" />

      <section>
        <h2 className="font-display text-2xl">Buttons</h2>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Button>Add to cart</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="outline">Outline</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="link">Link</Button>
          <Button variant="destructive">Remove</Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button size="sm">Small</Button>
          <Button size="default">Default</Button>
          <Button size="lg">Large</Button>
        </div>
      </section>

      <Separator className="my-12" />

      <section>
        <h2 className="font-display text-2xl">Badges</h2>
        <div className="mt-6 flex flex-wrap gap-3">
          <Badge>In stock</Badge>
          <Badge variant="secondary">New</Badge>
          <Badge variant="outline">Limited</Badge>
          <Badge variant="destructive">Out of stock</Badge>
        </div>
      </section>

      <Separator className="my-12" />

      <section>
        <h2 className="font-display text-2xl">Card</h2>
        <div className="mt-6 max-w-sm">
          <Card>
            <CardHeader>
              <CardTitle className="font-display text-lg">
                Ceramic Car Shampoo 500ml
              </CardTitle>
              <CardDescription>
                pH-balanced ceramic-infused shampoo for a deep, safe clean.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="font-display text-xl text-primary">₹649</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <Separator className="my-12" />

      <section>
        <h2 className="font-display text-2xl">Input</h2>
        <div className="mt-6 max-w-sm">
          <Input placeholder="Search parts, brands, vehicles..." />
        </div>
      </section>
    </main>
  )
}
