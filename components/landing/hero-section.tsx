import { Button } from "@/components/ui/button"
import Link from "next/link"
import Image from "next/image"

export function HeroSection() {
  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center gap-12">
          <div className="flex-1 space-y-6">
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
              Connect with anyone, <span className="text-primary">anywhere</span>
            </h1>
            <p className="text-xl text-muted-foreground">
              High-quality video meetings with advanced features for teams of all sizes.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Button size="lg" asChild>
                <Link href="/meeting/new">Start a Meeting</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/auth/register">Sign Up Free</Link>
              </Button>
            </div>
          </div>
          <div className="flex-1 relative">
            <div className="aspect-video rounded-xl overflow-hidden shadow-xl border">
              <Image
                src="/placeholder.svg?height=720&width=1280"
                alt="Video conference screenshot"
                width={640}
                height={360}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-tr from-primary/20 to-transparent"></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
