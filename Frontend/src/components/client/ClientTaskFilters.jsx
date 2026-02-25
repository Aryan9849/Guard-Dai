import React from "react";
import { Grid3X3, List, Search, SlidersHorizontal } from "lucide-react";

export default function ClientTaskFilters({
  search,
  setSearch,
  status,
  setStatus,
  priority,
  setPriority,
  sortBy,
  setSortBy,
  taskView,
  setTaskView,
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/4 p-4 backdrop-blur-xl">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Search */}
        <div className="flex flex-1 items-center gap-3">
          <div className="relative w-full max-w-xl">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by location or description..."
              className="h-11 w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-white/20"
            />
          </div>

          <div className="hidden items-center gap-2 lg:flex">
            <span className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/60">
              <SlidersHorizontal size={14} />
              Filters
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm text-white/80 outline-none transition hover:bg-white/7"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="accepted">Accepted</option>
            <option value="ongoing">Ongoing</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm text-white/80 outline-none transition hover:bg-white/7"
          >
            <option value="all">All Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="h-11 rounded-2xl border border-white/10 bg-white/5 px-4 text-sm text-white/80 outline-none transition hover:bg-white/7"
          >
            <option value="newest">Newest</option>
            <option value="oldest">Oldest</option>
            <option value="priceHigh">Price High</option>
            <option value="priceLow">Price Low</option>
            <option value="priorityHigh">Priority High</option>
          </select>

          {/* View Toggle */}
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-1">
            <button
              onClick={() => setTaskView("grid")}
              className={`grid h-9 w-9 place-items-center rounded-xl transition ${
                taskView === "grid" ? "bg-white/10 text-white" : "text-white/60"
              }`}
            >
              <Grid3X3 size={16} />
            </button>
            <button
              onClick={() => setTaskView("list")}
              className={`grid h-9 w-9 place-items-center rounded-xl transition ${
                taskView === "list" ? "bg-white/10 text-white" : "text-white/60"
              }`}
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
