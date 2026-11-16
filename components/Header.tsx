import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tooltip } from "@/components/ui/tooltip";

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-[#293e65]/30">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Left: Logo + Brand */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="w-9 h-9 rounded-md bg-[#293e65] flex items-center justify-center text-white font-bold text-lg flex-shrink-0">
            A
          </div>
          <div className="flex flex-col gap-0 leading-none flex-shrink-0">
            <span className="text-lg font-bold tracking-tight text-[#293e65]">
              Akshaya-Center
            </span>
            <span className="text-xs text-slate-500 mt-[-4px]">nalumukk</span>
          </div>
        </div>

        {/* Center: Navigation buttons */}
        <nav className="flex items-center gap-3 flex-shrink-0 hidden md:flex">
          <Button size="default" className="flex-shrink-0">
            Services
          </Button>
          <Button size="default" className="flex-shrink-0">
            About
          </Button>
          <Button size="default" className="flex-shrink-0">
            Contact
          </Button>
        </nav>

        {/* Right: Search + Location */}
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="relative w-64 flex-shrink-0">
            <Input
              placeholder="Search services"
              className="pl-10"
            />
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4 pointer-events-none">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>
          <Tooltip content="Find Location">
            <button className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-md border border-slate-300 bg-white text-slate-600 hover:bg-slate-50 transition-colors">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0zM15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </button>
          </Tooltip>
        </div>
      </div>
    </header>
  );
}
