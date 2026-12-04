
import { Bell, Search, Sparkles } from "lucide-react";

export default function Header({ activePage }) {
  return (
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div>
        <div className="mb-1 flex items-center gap-2 text-sm font-medium text-purple-500">
          <Sparkles size={15} />
          Your university at a glance
        </div>

        <h2 className="text-3xl font-extrabold tracking-tight text-[#29234b]">
          {activePage === "Dashboard" ? "Good morning! 👋" : activePage}
        </h2>

        <p className="mt-1 text-sm text-gray-500">
          {activePage === "Dashboard"
            ? "Here's what's happening on your campus today."
            : `Manage your university ${activePage.toLowerCase()}.`}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 md:flex">
          <Search size={18} className="text-gray-400" />
          <span className="text-sm text-gray-400">Search anything...</span>
        </div>

        <button
          aria-label="Notifications"
          className="relative rounded-xl border border-gray-200 bg-white p-3 text-gray-600 transition hover:bg-purple-50"
        >
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-orange-500 ring-2 ring-white" />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ffe3d6] font-bold text-[#b65c37]">
          MH
        </div>
      </div>
    </header>
  );
}
