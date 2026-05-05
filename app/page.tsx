import Link from "next/link";
import { Header } from "@/components";
import { Button } from "@/components/Button";
import { Card, CardContent, CardDescription, CardTitle } from "@/components/Card";
import { RevealOnScroll } from "@/components/RevealOnScroll";

const features = [
  {
    icon: "Search",
    title: "Advanced Search",
    description:
      "Find properties with practical filters and smart recommendations tailored to your needs.",
  },
  {
    icon: "Docs",
    title: "Streamlined Documents",
    description:
      "Collect rental and purchase application documents with a guided workflow.",
  },
  {
    icon: "Verified",
    title: "Secure And Verified",
    description:
      "All property posts and account actions are verified for trust and safety.",
  },
  {
    icon: "Chat",
    title: "Direct Communication",
    description:
      "Connect directly with property owners and managers without hidden complexity.",
  },
  {
    icon: "Global",
    title: "Global Reach",
    description: "Access opportunities in multiple countries from one platform.",
  },
  {
    icon: "Fast",
    title: "Fast Inquiry",
    description: "Start a property request in minutes using a clear and guided flow.",
  },
];

export default function Home() {
  return (
    <>
      <Header isAuthenticated={false} />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative min-h-[92vh] overflow-hidden">
          {/* Background image */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1800&q=80"
            alt="Hero property"
            className="absolute inset-0 h-full w-full object-cover"
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-linear-to-r from-slate-900/90 via-slate-900/70 to-slate-900/30" />

          <RevealOnScroll className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-16 sm:px-6 sm:py-24 md:py-28 lg:grid-cols-2 lg:gap-12 lg:px-8">
            <div className="space-y-6 sm:space-y-8">
              <div>
                <span className="inline-block rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1 sm:px-4 sm:py-1.5 text-xs font-semibold uppercase tracking-widest text-orange-400">
                  #1 Real Estate Platform
                </span>
                <h1 className="mt-4 sm:mt-5 text-4xl sm:text-5xl md:text-5xl lg:text-6xl font-bold leading-tight text-white">
                  Find Your{" "}
                  <span className="bg-linear-to-r from-orange-400 to-orange-300 bg-clip-text text-transparent">
                    Perfect
                  </span>
                  <br />
                  Dream Home
                </h1>
                <p className="mt-4 sm:mt-6 max-w-xl text-base sm:text-lg md:text-xl leading-relaxed text-slate-300">
                  Discover premium properties locally and abroad. EstateHub helps
                  you explore, apply, and complete property inquiries in a clear
                  and stress-free experience.
                </p>
              </div>

              {/* Quick search bar */}
              <div className="flex flex-col sm:flex-row max-w-xl items-stretch sm:items-center gap-2 rounded-2xl border border-white/10 bg-white/10 p-2 backdrop-blur-md">
                <input
                  type="text"
                  placeholder="Search by city, state, or ZIP code…"
                  className="flex-1 bg-transparent px-3 py-2.5 sm:py-2 text-sm sm:text-base text-white placeholder-slate-400 outline-none"
                />
                <Link href="/explore">
                  <Button size="sm" className="shrink-0 rounded-xl">
                    Search
                  </Button>
                </Link>
              </div>

              <div className="flex flex-col gap-3 sm:gap-4 sm:flex-row">
                <Link href="/explore" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full">
                    Explore Properties
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button variant="outline" size="lg" className="w-full border-white/30 text-white hover:bg-white hover:text-slate-900 sm:w-auto">
                    Create Account
                  </Button>
                </Link>
              </div>
            </div>

            {/* Stats card */}
            <div className="hidden lg:flex justify-end">
              <div className="rounded-2xl border border-white/10 bg-white/10 p-8 backdrop-blur-md">
                <div className="grid grid-cols-2 gap-8">
                  {[
                    { value: "2,500+", label: "Properties Listed" },
                    { value: "50K+", label: "Happy Customers" },
                    { value: "150+", label: "Countries" },
                    { value: "98%", label: "Satisfaction Rate" },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center">
                      <p className="text-4xl font-bold text-orange-400">{stat.value}</p>
                      <p className="mt-1 text-sm text-slate-300">{stat.label}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-8 rounded-xl border border-white/10 bg-white/5 p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 text-xl">🏠</div>
                    <div>
                      <p className="font-semibold text-white">Manhattan Riverside Penthouse</p>
                      <p className="text-sm text-orange-400">$2,350,000 — New York, USA</p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">4 Beds</span>
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-300">3 Baths</span>
                    <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs text-emerald-400">Available</span>
                  </div>
                </div>
              </div>
            </div>
          </RevealOnScroll>

          {/* Mobile stats strip */}
          <div className="relative border-t border-white/10 bg-slate-900/70 backdrop-blur-md lg:hidden">
            <div className="mx-auto flex max-w-7xl justify-around px-4 py-5">
              {[
                { value: "2,500+", label: "Listings" },
                { value: "50K+", label: "Customers" },
                { value: "150+", label: "Countries" },
              ].map((stat) => (
                <div key={stat.label} className="text-center">
                  <p className="text-2xl font-bold text-orange-400">{stat.value}</p>
                  <p className="text-xs text-slate-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-white py-20 sm:py-28">
          <RevealOnScroll delayMs={70} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <RevealOnScroll>
              <div className="mb-14 text-center">
                <h2 className="text-4xl font-bold text-slate-900">Why Choose EstateHub?</h2>
                <p className="mt-4 text-xl text-slate-600">
                  We make real estate management simple, transparent, and reliable.
                </p>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delayMs={80}>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                {features.map((feature) => (
                  <Card key={feature.title} hover>
                    <CardContent className="pt-6">
                      <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-orange-500">
                        {feature.icon}
                      </p>
                      <CardTitle className="mb-2 text-xl">{feature.title}</CardTitle>
                      <CardDescription>{feature.description}</CardDescription>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </RevealOnScroll>
          </RevealOnScroll>
        </section>

        <section className="bg-linear-to-r from-slate-900 to-slate-800 py-20 sm:py-28">
          <RevealOnScroll>
            <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
              <h2 className="mb-4 text-4xl font-bold text-white">Ready To Find Your Next Property?</h2>
              <p className="mb-8 text-xl text-white/90">
                Join thousands of customers using EstateHub to discover quality real
                estate opportunities.
              </p>
              <div className="flex flex-col justify-center gap-4 sm:flex-row">
                <Link href="/explore">
                  <Button size="lg" variant="secondary">
                    Start Exploring
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button size="lg" className="bg-white text-slate-900 hover:bg-slate-100">
                    Sign Up Free
                  </Button>
                </Link>
              </div>
            </div>
          </RevealOnScroll>
        </section>
      </main>
    </>
  );
}
