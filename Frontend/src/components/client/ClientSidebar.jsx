import React from "react";
import {
  LayoutDashboard,
  Bell,
  Wallet,
  LifeBuoy,
  Settings,
  User2,
  ChevronLeft,
  ChevronRight,
  Shield,
} from "lucide-react";

export default function ClientSidebar({
  collapsed,
  setCollapsed,
  activePage,
  setActivePage,
}) {
  const nav = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "wallet", label: "Wallet", icon: Wallet },
    { id: "support", label: "Support", icon: LifeBuoy },
    { id: "settings", label: "Settings", icon: Settings },
    { id: "profile", label: "Profile", icon: User2 },
  ];

  return (
    <aside
      className={`sticky top-0 hidden h-screen flex-col border-r border-white/10 bg-[#070A12]/60 backdrop-blur-xl md:flex ${
        collapsed ? "w-[84px]" : "w-[280px]"
      }`}
    >
      {/* Brand */}
      <div className="flex items-center justify-between gap-3 px-4 py-5">
        <div className="flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-purple-500/80 to-cyan-500/80 shadow-lg shadow-purple-500/20">
            <Shield size={18} className="text-white" />
          </div>

          {!collapsed && (
            <div>
              <p className="text-xs text-white/50">Client Panel</p>
              <h2 className="text-base font-semibold text-white">Guard Dai</h2>
            </div>
          )}
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/70 transition hover:bg-white/10"
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Nav */}
      <div className="px-3">
        {nav.map((item) => {
          const Icon = item.icon;
          const active = activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`mb-2 flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-sm transition ${
                active
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
            >
              <span
                className={`grid h-10 w-10 place-items-center rounded-xl border ${
                  active
                    ? "border-white/15 bg-white/10"
                    : "border-white/10 bg-white/5"
                }`}
              >
                <Icon size={18} />
              </span>

              {!collapsed && (
                <div className="flex flex-1 items-center justify-between">
                  <span className="font-medium">{item.label}</span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Bottom */}
      <div className="mt-auto p-4">
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-white/0 p-4">
          {!collapsed ? (
            <>
              <p className="text-sm font-semibold text-white">
                Need Guards instantly?
              </p>
              <p className="mt-1 text-xs text-white/60">
                Use High Priority for fastest response.
              </p>
            </>
          ) : (
            <p className="text-xs text-white/60">Tip</p>
          )}
        </div>
      </div>
    </aside>
  );
}
