import React from "react";
import { Flame, Sparkles, Plus, ShieldCheck } from "lucide-react";

export default function ClientHero({ onCreateTask }) {
  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-white/7 via-white/4 to-white/2 p-6 shadow-2xl shadow-black/40 sm:p-8">
      {/* Glow */}
      <div className="pointer-events-none absolute -top-32 -right-32 h-[360px] w-[360px] rounded-full bg-purple-600/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[360px] w-[360px] rounded-full bg-cyan-500/15 blur-[120px]" />

      <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/70">
            <Sparkles size={14} />
            Premium Client Dashboard
          </div>

          <h2 className="mt-4 text-2xl font-semibold text-white sm:text-3xl">
            Request a Guard in Minutes.
          </h2>

          <p className="mt-2 max-w-2xl text-sm text-white/65 sm:text-base">
            Create a request, choose priority, and let Guard Dai instantly notify
            nearby guards. Track everything live — from acceptance to completion.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70">
              <ShieldCheck size={16} />
              Verified Guards
            </span>

            <span className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70">
              <Flame size={16} />
              High Priority = Fastest Response
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={onCreateTask}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-purple-500/90 to-cyan-500/90 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition hover:opacity-95"
          >
            <Plus size={18} />
            Create Guard Request
          </button>

          <button className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-white/80 transition hover:bg-white/10">
            View How It Works
          </button>
        </div>
      </div>
    </div>
  );
}
