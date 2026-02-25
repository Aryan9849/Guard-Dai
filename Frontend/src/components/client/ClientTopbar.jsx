// src/components/client/ClientTopbar.jsx
import React, { useContext } from "react";
import { Bell, ChevronDown, Menu, Plus, Search, Shield } from "lucide-react";
import { ClientDataContext } from "../../context/ClientContext";

export default function ClientTopbar({
  onCreateTask,
  activePage,
  sidebarCollapsed,
  setSidebarCollapsed,
}) {
  const { client } = useContext(ClientDataContext); // ✅ get client from context

  const pageTitle = {
    dashboard: "Dashboard",
    notifications: "Notifications",
    wallet: "Wallet",
    support: "Support",
    settings: "Settings",
    profile: "Profile",
  }[activePage];

  const clientName = client?.fullname
    ? `${client.fullname.firstname} ${client.fullname.lastname}`
    : "Guest"; // fallback

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#070A12]/70 backdrop-blur-xl">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        {/* Left */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10"
          >
            <Menu size={18} />
          </button>

          <div className="hidden sm:block">
            <p className="text-sm text-white/60">Guard Dai</p>
            <h1 className="text-lg font-semibold text-white">{pageTitle}</h1>
          </div>
        </div>

        {/* Center Search */}
        <div className="hidden w-[520px] max-w-full md:block">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40"
            />
            <input
              placeholder="Search locations, requests, guards..."
              className="h-11 w-full rounded-2xl border border-white/10 bg-white/5 pl-10 pr-4 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-white/20 focus:bg-white/7"
            />
          </div>
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          <button
            onClick={onCreateTask}
            className="hidden items-center gap-2 rounded-2xl bg-gradient-to-r from-purple-500/90 to-cyan-500/90 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-purple-500/20 transition hover:opacity-95 sm:flex"
          >
            <Plus size={18} />
            Create Request
          </button>

          <button className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/80 transition hover:bg-white/10">
            <Bell size={18} />
          </button>

          <button className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-white/80 transition hover:bg-white/10">
            <span className="grid h-7 w-7 place-items-center rounded-xl bg-white/10">
              <Shield size={16} />
            </span>
            <span className="hidden sm:block">{clientName}</span> {/* ✅ dynamic name */}
            <ChevronDown size={16} className="text-white/50" />
          </button>
        </div>
      </div>
    </header>
  );
}