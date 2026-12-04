import { useEffect, useMemo, useState } from "react";
import { Users, BookOpen, GraduationCap, CalendarCheck, RefreshCw } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import api from "../services/api";

const COLORS = ["#8B5CF6", "#FB7185", "#FBBF24", "#34D399"];

export default function Dashboard() {
  const [data, setData] = useState({ students: [], departments: [], instructors: [], courses: [], enrollments: [], attendance: [], grades: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const endpoints = ["/students", "/departments", "/instructors", "/courses", "/enrollments", "/attendance", "/grades"];
      const responses = await Promise.all(endpoints.map(endpoint => api.get(endpoint)));
      const keys = ["students", "departments", "instructors", "courses", "enrollments", "attendance", "grades"];
      const next = {};
      keys.forEach((key, index) => { next[key] = responses[index].data; });
      setData(next);
    } catch (err) {
      setError(err.userMessage || "Could not load dashboard data. Check the API connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadDashboard(); }, []);

  const attendanceSummary = useMemo(() => {
    const counts = { Present: 0, Absent: 0, Late: 0, Excused: 0 };
    data.attendance.forEach(record => {
      if (Object.prototype.hasOwnProperty.call(counts, record.status)) counts[record.status]++;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [data.attendance]);

  const attendanceRate = data.attendance.length
    ? Math.round((data.attendance.filter(item => item.status === "Present").length / data.attendance.length) * 100)
    : 0;

  const cards = [
    { label: "Total Students", value: data.students.length, icon: Users, tone: "bg-violet-100 text-violet-700", note: "Registered students" },
    { label: "Courses", value: data.courses.length, icon: BookOpen, tone: "bg-orange-100 text-orange-700", note: "Available courses" },
    { label: "Instructors", value: data.instructors.length, icon: GraduationCap, tone: "bg-blue-100 text-blue-700", note: "Teaching staff" },
    { label: "Attendance", value: `${attendanceRate}%`, icon: CalendarCheck, tone: "bg-emerald-100 text-emerald-700", note: "Present records" },
  ];

  const enrollmentByCourse = data.courses.map(course => ({
    course: course.courseCode,
    enrollments: data.enrollments.filter(item => item.courseId === course.courseId).length,
  })).sort((a, b) => b.enrollments - a.enrollments).slice(0, 7);

  const recentStudents = [...data.students].slice(-5).reverse();

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-violet-600">Overview</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">A live snapshot of your campus data.</p>
        </div>
        <button onClick={loadDashboard} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-violet-50 disabled:opacity-50">
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Refresh data
        </button>
      </div>

      {error && <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <div className="rounded-2xl bg-gradient-to-r from-violet-700 via-violet-600 to-fuchsia-600 p-6 text-white shadow-sm sm:p-8">
        <p className="text-sm font-semibold text-violet-100">WELCOME TO CAMPUSFLOW</p>
        <h2 className="mt-2 text-2xl font-bold sm:text-3xl">Your campus, connected.</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-violet-100">Manage students, academic departments, courses, attendance and grades from one place.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(card => {
          const Icon = card.icon;
          return <div key={card.label} className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between"><div><p className="text-sm font-medium text-slate-500">{card.label}</p><p className="mt-2 text-3xl font-bold text-slate-800">{loading ? "—" : card.value}</p><p className="mt-1 text-xs text-slate-400">{card.note}</p></div><div className={`rounded-xl p-3 ${card.tone}`}><Icon size={22} /></div></div>
          </div>;
        })}
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-800">Enrollments by course</h3>
          <p className="mt-1 text-sm text-slate-500">Current enrollment count for each course.</p>
          <div className="mt-5 h-72">
            {loading ? <div className="flex h-full items-center justify-center text-sm text-slate-400">Loading chart...</div> : <ResponsiveContainer width="100%" height="100%"><AreaChart data={enrollmentByCourse}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="course" /><YAxis allowDecimals={false} /><Tooltip /><Area type="monotone" dataKey="enrollments" stroke="#8B5CF6" fill="#C4B5FD" fillOpacity={0.45} /></AreaChart></ResponsiveContainer>}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <h3 className="font-bold text-slate-800">Attendance breakdown</h3>
          <p className="mt-1 text-sm text-slate-500">Distribution based on recorded attendance.</p>
          <div className="mt-5 flex h-72 items-center">
            {loading ? <div className="w-full text-center text-sm text-slate-400">Loading chart...</div> : data.attendance.length === 0 ? <div className="w-full text-center text-sm text-slate-400">No attendance records yet.</div> : <div className="grid w-full grid-cols-1 items-center gap-3 sm:grid-cols-2"><div className="h-64"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={attendanceSummary} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={3}>{attendanceSummary.map((entry, index) => <Cell key={entry.name} fill={COLORS[index]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div><div className="space-y-3">{attendanceSummary.map((item, index) => <div key={item.name} className="flex items-center justify-between text-sm"><span className="flex items-center gap-2 text-slate-600"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[index] }} />{item.name}</span><span className="font-semibold text-slate-800">{item.value}</span></div>)}</div></div>}
          </div>
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 p-5"><h3 className="font-bold text-slate-800">Student directory preview</h3><p className="mt-1 text-sm text-slate-500">Recently returned student records.</p></div>
        {loading ? <p className="p-8 text-center text-sm text-slate-400">Loading students...</p> : recentStudents.length === 0 ? <p className="p-8 text-center text-sm text-slate-400">No students have been added yet.</p> : <div className="divide-y divide-slate-100">{recentStudents.map(student => <div key={student.studentId} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-slate-800">{student.firstName} {student.lastName}</p><p className="text-xs text-slate-500">{student.email}</p></div><span className="text-sm text-violet-700">{student.departmentName || "Unassigned"}</span></div>)}</div>}
      </section>
    </div>
  );
}
