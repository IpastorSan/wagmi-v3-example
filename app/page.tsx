import ContractDemo from "../components/ContractDemo";
import ConnectWalletButton from "../components/ConnectWalletButton";

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.15),transparent_55%),radial-gradient(circle_at_20%_80%,_rgba(245,158,11,0.15),transparent_50%),linear-gradient(180deg,_#f8fafc_0%,_#eef2ff_35%,_#f8fafc_100%)]">
      <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-emerald-200/40 blur-3xl" />
      <div className="absolute right-0 top-40 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-96 w-96 rounded-full bg-sky-200/40 blur-3xl" />

      <main className="relative z-10 mx-auto flex min-h-screen w-full max-w-6xl flex-col justify-center gap-10 px-6 py-16">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/70 bg-white/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-700 shadow-sm backdrop-blur">
            Wagmi v3 Mint Lab
          </div>
          <ConnectWalletButton />
        </div>

        <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div className="space-y-6">
            <h1 className="text-balance text-4xl font-semibold text-slate-900 sm:text-5xl">
              Ship a polished mint flow with wagmi v3 and Base Sepolia
            </h1>
            <p className="text-pretty text-lg text-slate-600">
              This workspace mirrors the article examples with a real contract wired in. Test write calls, confirm receipts, and validate the new mutation pattern end to end.
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center rounded-full border border-slate-200/80 bg-white/70 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-slate-600 uppercase cursor-default">
                write contracts
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-200/80 bg-white/70 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-slate-600 uppercase cursor-default">
                receipt tracking
              </span>
              <span className="inline-flex items-center rounded-full border border-slate-200/80 bg-white/70 px-3 py-1 text-xs font-semibold tracking-[0.18em] text-slate-600 uppercase cursor-default">
                Base Sepolia
              </span>
            </div>
          </div>
          <div className="rounded-3xl border border-white/70 bg-white/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.15)] backdrop-blur">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-slate-900">GaslessMintNFT</p>
                <p className="text-xs text-slate-500">Deployment: Base Sepolia</p>
              </div>
              <div className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                Live contract
              </div>
            </div>
            <div className="mt-6 grid gap-4 text-sm text-slate-600">
              <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4">
                <p className="font-semibold text-slate-800">What you can test</p>
                <p className="mt-1 text-sm text-slate-500">
                  Write to a real NFT contract, follow receipt confirmations, and inspect mutation state transitions in wagmi v3.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-4">
                <p className="font-semibold text-slate-800">Next up</p>
                <p className="mt-1 text-sm text-slate-500">
                  Add a wallet connection UI, then validate event listeners for minted tokens.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-3xl border border-white/70 bg-white/75 p-6 shadow-[0_30px_120px_rgba(15,23,42,0.12)] backdrop-blur">
          <ContractDemo />
        </section>
      </main>
    </div>
  );
}
