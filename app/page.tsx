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
        <section className="relative overflow-hidden bg-linear-to-br from-white via-slate-100 to-slate-50 py-20 sm:py-28">
          <RevealOnScroll className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="space-y-8">
              <div>
                <h1 className="text-5xl font-bold leading-tight sm:text-6xl">
                  <span className="bg-linear-to-r from-slate-900 to-orange-500 bg-clip-text text-transparent">
                    Find Your Perfect
                  </span>
                  <br />
                  <span className="text-slate-900">Dream Home</span>
                </h1>
                <p className="mt-6 text-xl leading-relaxed text-slate-600">
                  Discover premium properties locally and abroad. EstateHub helps
                  customers explore, apply, and complete property inquiries in a
                  clear and stress-free experience.
                </p>
              </div>

              <div className="flex flex-col gap-4 sm:flex-row">
                <Link href="/explore">
                  <Button size="lg" className="w-full sm:w-auto">
                    Explore Properties
                  </Button>
                </Link>
                <Link href="/auth/register">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Create Account
                  </Button>
                </Link>
              </div>

              <div className="flex gap-8 pt-2">
                <div>
                  <p className="text-3xl font-bold text-orange-500">2,500+</p>
                  <p className="text-slate-600">Properties Listed</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-orange-500">50K+</p>
                  <p className="text-slate-600">Happy Customers</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-orange-500">150+</p>
                  <p className="text-slate-600">Countries</p>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 rounded-2xl bg-linear-to-r from-orange-500 to-orange-300 opacity-25 blur-3xl" />
              <div className="relative flex h-96 items-center justify-center rounded-2xl bg-linear-to-br from-orange-500 to-orange-300 p-8 text-center text-white">
                <div>
                  <p className="text-3xl font-semibold">EstateHub</p>
                  <p className="mt-3 text-lg">Your journey to the right property starts here.</p>
                </div>
              </div>
            </div>
          </RevealOnScroll>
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
