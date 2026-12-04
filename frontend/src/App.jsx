
import { useState } from "react";
import { GraduationCap } from "lucide-react";

import Sidebar from "./components/layout/Sidebar";
import Header from "./components/layout/Header";

import Dashboard from "./pages/Dashboard";
import Students from "./pages/Students";
import Departments from "./pages/Departments";
import Instructors from "./pages/Instructors";
import Courses from "./pages/Courses";
import Enrollments from "./pages/Enrollments";
import Attendance from "./pages/Attendance";
import Grades from "./pages/Grades";

const pages = [
  "Dashboard",
  "Students",
  "Departments",
  "Instructors",
  "Courses",
  "Enrollments",
  "Attendance",
  "Grades",
];

export default function App() {
  const [activePage, setActivePage] = useState("Dashboard");

  const renderPage = () => {
    switch (activePage) {
      case "Dashboard":
        return <Dashboard />;

      case "Students":
        return <Students />;

      case "Departments":
        return <Departments />;

      case "Instructors":
        return <Instructors />;

      case "Courses":
        return <Courses />;

      case "Enrollments":
        return <Enrollments />;

      case "Attendance":
        return <Attendance />;

      case "Grades":
        return <Grades />;

      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F7FC]">
      {/* Desktop Sidebar */}
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
      />

      <main className="min-h-screen lg:ml-64">
        {/* Mobile Navigation */}
        <div className="sticky top-0 z-20 border-b border-gray-100 bg-white px-4 py-3 lg:hidden">
          <div className="mb-3 flex items-center gap-2 font-extrabold text-[#29234b]">
            <GraduationCap className="text-purple-600" />
            CampusFlow
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1">
            {pages.map((page) => (
              <button
                key={page}
                onClick={() => setActivePage(page)}
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                  activePage === page
                    ? "bg-purple-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-purple-50 hover:text-purple-600"
                }`}
              >
                {page}
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="mx-auto max-w-[1600px] p-4 sm:p-6 lg:p-9">
          <Header activePage={activePage} />

          <div className="mt-6">
            {renderPage()}
          </div>

          {/* Footer */}
          <footer className="mt-10 border-t border-gray-200 py-5 text-center text-xs text-gray-400">
            Made with 💜 for better campus management · CampusFlow 2026
          </footer>
        </div>
      </main>
    </div>
  );
}
