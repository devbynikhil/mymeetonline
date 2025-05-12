import type React from "react"
import Link from "next/link"
import { ModeToggle } from "@/components/mode-toggle"

interface AuthLayoutProps {
  children: React.ReactNode
  title: string
  description: string
}

export function AuthLayout({ children, title, description }: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Left side - Form */}
      <div className="flex flex-col justify-center p-4 md:p-8">
        <div className="mx-auto w-full max-w-md">
          <div className="flex justify-between items-center mb-8">
            <Link href="/" className="font-bold text-2xl">
              MeetSync
            </Link>
            <ModeToggle />
          </div>

          <div className="space-y-2 mb-8">
            <h1 className="text-3xl font-bold">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
          </div>

          {children}
        </div>
      </div>

      {/* Right side - Image/Branding */}
      <div className="hidden md:flex bg-muted items-center justify-center p-8">
        <div className="max-w-md space-y-6 text-center">
          <div className="rounded-full bg-primary/10 p-8 inline-block">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-12 w-12 text-primary"
            >
              <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold">Transform your virtual meetings</h2>
          <p className="text-muted-foreground">
            Join thousands of teams who use MeetSync for high-quality video conferencing, team collaboration, and
            seamless communication.
          </p>
        </div>
      </div>
    </div>
  )
}
