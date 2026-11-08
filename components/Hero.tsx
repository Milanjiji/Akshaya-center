import Link from "next/link";

export default function Hero() {
  return (
    <section
      className="relative min-h-[80vh] flex flex-col items-center justify-center overflow-hidden bg-slate-950 text-white"
      aria-label="Hero"
    >
      {/* Decorative background glow */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <div className="absolute top-[-10%] left-[-10%] w-[60%] h-[60%] rounded-full bg-indigo-600/20 blur-[120px]"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] rounded-full bg-emerald-600/15 blur-[120px]"></div>
      </div>

      <div className="relative z-10 px-6 text-center max-w-3xl mx-auto">
        <span className="inline-block px-4 py-1.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 text-xs font-semibold uppercase tracking-widest mb-6">
          Service-centric solutions
        </span>
        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-6 tracking-tight">
          Expert services that <br className="hidden md:block" />
          scale your business
        </h1>
        <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-xl mx-auto leading-relaxed">
          We deliver professional, results-driven services tailored to your
          needs — from strategy to execution.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/services"
            className="px-8 py-4 bg-white text-slate-950 font-semibold rounded-xl shadow-lg hover:bg-indigo-50 transition-all"
          >
            Explore Services
          </Link>
          <Link
            href="/contact"
            className="px-8 py-4 border border-white/20 text-white font-semibold rounded-xl hover:bg-white/10 transition-all"
          >
            Get a Free Quote
          </Link>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 animate-bounce" aria-hidden="true">
        <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 14l-7 7m0 0l-7-7m7 7V3"
          />
        </svg>
      </div>
    </section>
  );
}