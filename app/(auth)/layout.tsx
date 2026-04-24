import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-linear-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Top bar */}
      <nav className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-6 py-4 sm:px-10">
        <Link href="/" className="flex items-center gap-2 font-bold text-xl text-white">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-500 text-white">
            🏠
          </div>
          <span>EstateHub</span>
        </Link>
        <Link
          href="/explore"
          className="text-sm text-slate-300 transition-colors hover:text-white"
        >
          Browse Properties →
        </Link>
      </nav>

      {/* Decorative blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-orange-500 opacity-10 blur-3xl" />
        <div className="absolute -bottom-32 -right-32 h-96 w-96 rounded-full bg-orange-400 opacity-10 blur-3xl" />
      </div>

      <div className="relative flex min-h-screen items-center justify-center px-4 py-24 sm:px-6">
        {children}
      </div>
    </div>
  );
}
