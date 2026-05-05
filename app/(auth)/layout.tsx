import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Top bar */}
      <nav className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 sm:px-6 md:px-10">
        <Link href="/" className="flex items-center gap-1 sm:gap-2 font-bold text-base sm:text-lg md:text-xl text-white">
          <div className="flex h-8 sm:h-9 w-8 sm:w-9 items-center justify-center rounded-lg bg-orange-500 text-white text-sm sm:text-base">
            🏠
          </div>
          <span className="hidden sm:inline">EstateHub</span>
        </Link>
        <Link
          href="/explore"
          className="text-xs sm:text-sm text-slate-300 transition-colors hover:text-white"
        >
          Browse Properties →
        </Link>
      </nav>

      {/* Decorative blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-64 sm:h-80 md:h-96 w-64 sm:w-80 md:w-96 rounded-full bg-orange-500 opacity-10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-64 sm:h-80 md:h-96 w-64 sm:w-80 md:w-96 rounded-full bg-orange-400 opacity-10 blur-3xl" />
      </div>

      <div className="relative flex min-h-screen items-center justify-center px-4 py-16 sm:py-20 md:py-24">
        {children}
      </div>
    </div>
  );
}
