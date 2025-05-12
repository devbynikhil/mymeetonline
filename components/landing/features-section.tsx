import { Video, Calendar, MessageSquare, Share2, Shield, Zap } from "lucide-react"

const features = [
  {
    icon: Video,
    title: "HD Video Conferencing",
    description: "Crystal clear video and audio for seamless communication with your team.",
  },
  {
    icon: Calendar,
    title: "Easy Scheduling",
    description: "Schedule meetings in advance and send automatic invitations to participants.",
  },
  {
    icon: MessageSquare,
    title: "In-Meeting Chat",
    description: "Public and private messaging during meetings for enhanced collaboration.",
  },
  {
    icon: Share2,
    title: "Screen Sharing",
    description: "Share your screen with one click to present documents, slides, and more.",
  },
  {
    icon: Shield,
    title: "Secure Meetings",
    description: "End-to-end encryption and advanced security features to protect your data.",
  },
  {
    icon: Zap,
    title: "AI-Powered Features",
    description: "Background blur, noise cancellation, and other AI enhancements.",
  },
]

export function FeaturesSection() {
  return (
    <section className="py-20 bg-muted/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Features</h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Everything you need for productive and engaging virtual meetings
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div key={index} className="bg-card p-6 rounded-lg border shadow-sm">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <feature.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
