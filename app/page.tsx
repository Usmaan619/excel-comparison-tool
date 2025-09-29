import { LoginForm } from "@/components/login-form"
import { FileText, BarChart3, Shield, Zap } from "lucide-react"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <FileText className="h-4 w-4 text-primary-foreground" />
              </div>
              <span className="text-xl font-semibold text-foreground">Excel CSV Compare</span>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#pricing" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Pricing
              </a>
              <a href="#docs" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Documentation
              </a>
              <a
                href="/login"
                className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2"
              >
                Sign In
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="space-y-4">
              <h1 className="text-4xl lg:text-5xl font-bold text-balance leading-tight">
                Compare Excel & CSV Files with <span className="text-primary">Professional Precision</span>
              </h1>
              <p className="text-lg text-muted-foreground text-pretty">
                Advanced file comparison tool that identifies differences, analyzes data patterns, and provides detailed
                insights for your spreadsheet workflows.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center gap-3 p-4 rounded-lg bg-card border border-border">
                <BarChart3 className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Advanced Analytics</span>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg bg-card border border-border">
                <Shield className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Secure Processing</span>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg bg-card border border-border">
                <Zap className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Lightning Fast</span>
              </div>
              <div className="flex items-center gap-3 p-4 rounded-lg bg-card border border-border">
                <FileText className="h-5 w-5 text-primary" />
                <span className="text-sm font-medium">Multiple Formats</span>
              </div>
            </div>
          </div>

          <div className="lg:pl-8">
            <LoginForm />
          </div>
        </div>
      </section>

      {/* Features Preview */}
      <section className="container mx-auto px-4 py-16 border-t border-border">
        <div className="text-center space-y-4 mb-12">
          <h2 className="text-3xl font-bold">Powerful Comparison Features</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Built for professionals who need accurate, detailed file comparisons with enterprise-grade security.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          <div className="space-y-4 p-6 rounded-lg bg-card border border-border">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <BarChart3 className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Visual Diff Analysis</h3>
            <p className="text-muted-foreground">
              Side-by-side comparison with highlighted differences, statistical summaries, and data pattern analysis.
            </p>
          </div>

          <div className="space-y-4 p-6 rounded-lg bg-card border border-border">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Shield className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Enterprise Security</h3>
            <p className="text-muted-foreground">
              Your files are processed securely with encryption at rest and in transit. No data is stored permanently.
            </p>
          </div>

          <div className="space-y-4 p-6 rounded-lg bg-card border border-border">
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <Zap className="h-6 w-6 text-primary" />
            </div>
            <h3 className="text-xl font-semibold">Instant Results</h3>
            <p className="text-muted-foreground">
              Advanced algorithms process large files quickly, delivering comprehensive comparison reports in seconds.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}
