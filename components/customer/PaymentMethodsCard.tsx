const paymentMethods = [
  {
    name: "Cash App",
    accent: "from-emerald-500 to-lime-400",
    description: "Fast domestic transfers for reservation fees and quick confirmations.",
  },
  {
    name: "Zelle",
    accent: "from-violet-600 to-fuchsia-500",
    description: "Direct bank-to-bank transfers for U.S.-based customers.",
  },
  {
    name: "Apple Pay",
    accent: "from-slate-900 to-slate-700",
    description: "Mobile-first checkout for approved applicants using supported devices.",
  },
  {
    name: "Bitcoin",
    accent: "from-amber-500 to-orange-500",
    description: "Crypto settlement option for clients who prefer digital asset transfers.",
  },
  {
    name: "Wire Transfer",
    accent: "from-sky-500 to-cyan-400",
    description: "Best for larger apartment payments and international transactions.",
  },
] as const;

export function PaymentMethodsCard() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-col gap-3">
        <p className="text-sm font-semibold uppercase tracking-wider text-slate-500">Payment Methods</p>
        <h3 className="text-2xl font-bold text-slate-900">Choose how you want to complete payment</h3>
        <p className="text-sm text-slate-600">
          We currently support Cash App, Zelle, Apple Pay, Bitcoin, and Wire Transfer.
          Your preferred method is collected with your application, and final payment instructions
          are issued after the apartment and terms are confirmed by the admin team.
        </p>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {paymentMethods.map((method) => (
          <div key={method.name} className="rounded-2xl border border-slate-200 p-4">
            <div className={`inline-flex rounded-full bg-linear-to-r ${method.accent} px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white`}>
              {method.name}
            </div>
            <p className="mt-3 text-sm leading-6 text-slate-600">{method.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}