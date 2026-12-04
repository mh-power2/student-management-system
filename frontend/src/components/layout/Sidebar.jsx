
import {
  LayoutDashboard,
  GraduationCap,
  Building2,
  Users,
  BookOpen,
  ClipboardList,
  CalendarCheck,
  Award,
  Settings,
  Sparkles,
} from "lucide-react";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Students", icon: GraduationCap },
  { name: "Departments", icon: Building2 },
  { name: "Instructors", icon: Users },
  { name: "Courses", icon: BookOpen },
  { name: "Enrollments", icon: ClipboardList },
  { name: "Attendance", icon: CalendarCheck },
  { name: "Grades", icon: Award },
];

export default function Sidebar({ activePage, setActivePage }) {
  return (
    <aside className="fixed left-0 top-0 z-30 hidden h-screen w-64 flex-col bg-[#29234b] px-5 py-7 text-white lg:flex">
      {/* Brand */}
      <div className="mb-12 flex items-center gap-3 px-2">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#a99aff] text-[#29234b] shadow-lg shadow-purple-950/20">
          <GraduationCap size={26} />
        </div>

        <div>
          <h1 className="text-xl font-extrabold tracking-tight">
            CampusFlow
          </h1>
          <p className="text-xs text-purple-200">
            Student management
          </p>
        </div>
      </div>

      {/* Navigation label */}
      <div className="mb-4 flex items-center justify-between px-3">
        <p className="text-xs font-bold uppercase tracking-widest text-purple-300">
          Main menu
        </p>
        <Sparkles size={14} className="text-purple-300" />
      </div>

      {/* Navigation links */}
      <nav className="flex-1 space-y-2">
        {navigation.map(({ name, icon: Icon }) => {
          const active = activePage === name;

          return (
            <button
              key={name}
              onClick={() => setActivePage(name)}
              aria-current={active ? "page" : undefined}
              className={`group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                active
                  ? "translate-x-1 bg-[#a99aff] text-[#29234b] shadow-lg shadow-purple-950/20"
                  : "text-purple-100 hover:translate-x-1 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon
                size={19}
                className={`transition-transform duration-200 ${
                  active ? "" : "group-hover:scale-110"
                }`}
              />

              <span>{name}</span>

              {active && (
                <span className="ml-auto h-2 w-2 rounded-full bg-[#29234b]" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Workspace card */}
      <div className="rounded-2xl border border-white/10 bg-white/5 p-4 transition hover:bg-white/10">
        <div className="mb-2 flex items-center gap-2 text-purple-200">
          <Settings size={17} />
          <span className="text-sm font-semibold">
            Workspace
          </span>
        </div>

        <p className="text-xs leading-5 text-purple-300">
          Your university management space. Everything organized in one place.
        </p>

        <div className="mt-4 flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-green-400" />
          <span className="text-xs font-medium text-purple-200">
            System online
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-5 border-t border-white/10 pt-5 text-center text-xs text-purple-300">
        CampusFlow © 2026
      </div>
    </aside>
  );
}
