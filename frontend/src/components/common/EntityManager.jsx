import { useCallback, useEffect, useMemo, useState } from "react";
import { Plus, Search, RefreshCw, Pencil, Trash2, X, AlertCircle } from "lucide-react";
import api from "../../services/api";

const configs = {
  students: {
    title: "Students", subtitle: "Manage student profiles and academic information.",
    endpoint: "/students", id: "studentId", search: ["firstName", "lastName", "email", "phone"],
    lookups: { departments: "/departments" },
    fields: [
      { name: "firstName", label: "First name", required: true, maxLength: 50 },
      { name: "lastName", label: "Last name", required: true, maxLength: 50 },
      { name: "email", label: "Email", type: "email", required: true, maxLength: 120 },
      { name: "phone", label: "Phone", maxLength: 20 },
      { name: "dateOfBirth", label: "Date of birth", type: "date" },
      { name: "gender", label: "Gender", type: "select", options: ["Male", "Female", "Other"] },
      { name: "address", label: "Address", type: "textarea", maxLength: 200 },
      { name: "departmentId", label: "Department", type: "lookup", source: "departments", value: "departmentId", text: "departmentName", required: true },
    ],
    columns: [
      { label: "Student", render: r => `${r.firstName} ${r.lastName}` },
      { label: "Email", key: "email" }, { label: "Phone", key: "phone" },
      { label: "Department", key: "departmentName" }, { label: "Gender", key: "gender" },
    ],
  },
  departments: {
    title: "Departments", subtitle: "Manage academic departments and locations.",
    endpoint: "/departments", id: "departmentId", search: ["departmentName", "location"],
    fields: [
      { name: "departmentName", label: "Department name", required: true, maxLength: 100 },
      { name: "location", label: "Location", maxLength: 100 },
    ],
    columns: [{ label: "Department", key: "departmentName" }, { label: "Location", key: "location" }],
  },
  instructors: {
    title: "Instructors", subtitle: "Manage instructor profiles and department assignments.",
    endpoint: "/instructors", id: "instructorId", search: ["instructorName", "email", "phone", "departmentName"],
    lookups: { departments: "/departments" },
    fields: [
      { name: "instructorName", label: "Instructor name", required: true, maxLength: 100 },
      { name: "email", label: "Email", type: "email", required: true, maxLength: 120 },
      { name: "phone", label: "Phone", maxLength: 20 },
      { name: "departmentId", label: "Department", type: "lookup", source: "departments", value: "departmentId", text: "departmentName", required: true },
    ],
    columns: [
      { label: "Instructor", key: "instructorName" }, { label: "Email", key: "email" },
      { label: "Phone", key: "phone" }, { label: "Department", key: "departmentName" },
    ],
  },
  courses: {
    title: "Courses", subtitle: "Manage courses, credit hours, departments and instructors.",
    endpoint: "/courses", id: "courseId", search: ["courseName", "courseCode", "departmentName", "instructorName"],
    lookups: { departments: "/departments", instructors: "/instructors" },
    fields: [
      { name: "courseName", label: "Course name", required: true, maxLength: 100 },
      { name: "courseCode", label: "Course code", required: true, maxLength: 20 },
      { name: "creditHours", label: "Credit hours", type: "number", required: true, min: 1, max: 6 },
      { name: "departmentId", label: "Department", type: "lookup", source: "departments", value: "departmentId", text: "departmentName", required: true },
      { name: "instructorId", label: "Instructor", type: "lookup", source: "instructors", value: "instructorId", text: "instructorName", required: true },
    ],
    columns: [
      { label: "Course", key: "courseName" }, { label: "Code", key: "courseCode" },
      { label: "Credits", key: "creditHours" }, { label: "Department", key: "departmentName" },
      { label: "Instructor", key: "instructorName" },
    ],
  },
  enrollments: {
    title: "Enrollments", subtitle: "Manage student registrations in courses.",
    endpoint: "/enrollments", id: "enrollmentId", search: ["studentName", "courseName"],
    lookups: { students: "/students", courses: "/courses" },
    fields: [
      { name: "studentId", label: "Student", type: "lookup", source: "students", value: "studentId", text: r => `${r.firstName} ${r.lastName}`, required: true },
      { name: "courseId", label: "Course", type: "lookup", source: "courses", value: "courseId", text: r => `${r.courseCode} — ${r.courseName}`, required: true },
      { name: "enrollmentDate", label: "Enrollment date", type: "date" },
    ],
    columns: [
      { label: "Student", key: "studentName" }, { label: "Course", key: "courseName" },
      { label: "Enrollment date", key: "enrollmentDate" },
    ],
  },
  attendance: {
    title: "Attendance", subtitle: "Record and review attendance for enrolled students.",
    endpoint: "/attendance", id: "attendanceId", search: ["studentName", "courseName", "status"],
    lookups: { enrollments: "/enrollments" },
    fields: [
      { name: "enrollmentId", label: "Student / course enrollment", type: "lookup", source: "enrollments", value: "enrollmentId", text: r => `${r.studentName} — ${r.courseName}`, required: true },
      { name: "attendanceDate", label: "Attendance date", type: "date", required: true },
      { name: "status", label: "Status", type: "select", options: ["Present", "Absent", "Late", "Excused"], required: true },
    ],
    columns: [
      { label: "Student", key: "studentName" }, { label: "Course", key: "courseName" },
      { label: "Date", key: "attendanceDate" }, { label: "Status", key: "status" },
    ],
  },
  grades: {
    title: "Grades", subtitle: "Manage student grades for course enrollments.",
    endpoint: "/grades", id: "gradeId", search: ["studentName", "courseName", "letterGrade"],
    lookups: { enrollments: "/enrollments" },
    fields: [
      { name: "enrollmentId", label: "Student / course enrollment", type: "lookup", source: "enrollments", value: "enrollmentId", text: r => `${r.studentName} — ${r.courseName}`, required: true },
      { name: "totalGrade", label: "Total grade (0–100)", type: "number", min: 0, max: 100, step: "0.01", required: true },
      { name: "letterGrade", label: "Letter grade", maxLength: 5 },
    ],
    columns: [
      { label: "Student", key: "studentName" }, { label: "Course", key: "courseName" },
      { label: "Total grade", key: "totalGrade" }, { label: "Letter grade", key: "letterGrade" },
    ],
  },
};

const inputClass = "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-100";
const emptyForm = (fields) => Object.fromEntries(fields.map(f => [f.name, ""]));
const dateValue = value => value ? String(value).slice(0, 10) : "";

function displayValue(row, column) {
  const value = column.render ? column.render(row) : row[column.key];
  return value === null || value === undefined || value === "" ? "—" : value;
}

export default function EntityManager({ resource }) {
  const config = configs[resource];
  const [rows, setRows] = useState([]);
  const [lookups, setLookups] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(() => emptyForm(config.fields));

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const requests = [api.get(config.endpoint)];
      const lookupNames = Object.keys(config.lookups || {});
      lookupNames.forEach(name => requests.push(api.get(config.lookups[name])));
      const responses = await Promise.all(requests);
      setRows(responses[0].data);
      const nextLookups = {};
      lookupNames.forEach((name, index) => { nextLookups[name] = responses[index + 1].data; });
      setLookups(nextLookups);
    } catch (err) {
      setError(err.userMessage || "Could not load records. Check that the backend is running.");
    } finally {
      setLoading(false);
    }
  }, [config]);

  useEffect(() => { loadData(); }, [loadData]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter(row => config.search.some(key => String(row[key] ?? "").toLowerCase().includes(term)));
  }, [rows, search, config]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm(config.fields));
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const openEdit = row => {
    setEditing(row);
    const next = {};
    config.fields.forEach(field => {
      const value = row[field.name];
      next[field.name] = field.type === "date" ? dateValue(value) : value ?? "";
    });
    setForm(next);
    setError("");
    setNotice("");
    setModalOpen(true);
  };

  const submit = async event => {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {};
      config.fields.forEach(field => {
        const value = form[field.name];
        if (field.type === "number" || field.type === "lookup") {
          payload[field.name] = value === "" ? null : Number(value);
        } else {
          payload[field.name] = value === "" ? null : value;
        }
      });
      if (resource === "grades" && payload.letterGrade === null) payload.letterGrade = null;
      if (editing) {
        await api.put(`${config.endpoint}/${editing[config.id]}`, payload);
        setNotice(`${config.title.slice(0, -1) || config.title} updated successfully.`);
      } else {
        await api.post(config.endpoint, payload);
        setNotice("Record created successfully.");
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err.userMessage || "Could not save this record. Please check the entered values.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async row => {
    const label = config.columns[0].render
      ? config.columns[0].render(row)
      : row[config.columns[0].key];
    if (!window.confirm(`Delete "${label}"? This action cannot be undone.`)) return;
    setError("");
    setNotice("");
    try {
      await api.delete(`${config.endpoint}/${row[config.id]}`);
      setNotice("Record deleted successfully.");
      await loadData();
    } catch (err) {
      setError(err.userMessage || "Could not delete this record.");
    }
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-1 text-sm font-medium text-violet-600">Campus directory</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">{config.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{config.subtitle}</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700">
          <Plus size={18} /> Add {config.title.endsWith("s") ? config.title.slice(0, -1) : config.title}
        </button>
      </div>

      {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{notice}</div>}
      {error && !modalOpen && <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"><AlertCircle size={18} className="mt-0.5 shrink-0" />{error}</div>}

      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-800">All {config.title}</h2>
            <p className="mt-1 text-sm text-slate-500">{rows.length} records from your database</p>
          </div>
          <div className="flex gap-3">
            <div className="relative flex-1 sm:w-72">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder={`Search ${config.title.toLowerCase()}...`} className={`${inputClass} pl-9`} />
            </div>
            <button onClick={loadData} disabled={loading} title="Refresh" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-violet-50 disabled:opacity-50">
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>

        {loading ? (
          <div className="flex flex-col items-center py-16 text-slate-500"><RefreshCw size={26} className="animate-spin text-violet-600" /><p className="mt-3 text-sm">Loading records...</p></div>
        ) : error && rows.length === 0 ? (
          <div className="p-10 text-center"><p className="font-semibold text-red-600">Unable to load {config.title.toLowerCase()}</p><p className="mt-2 text-sm text-slate-500">{error}</p><button onClick={loadData} className="mt-4 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white">Try again</button></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="bg-slate-50"><tr className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {config.columns.map(col => <th key={col.label} className="px-6 py-4">{col.label}</th>)}
                <th className="px-6 py-4 text-right">Actions</th>
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {filteredRows.map(row => (
                  <tr key={row[config.id]} className="transition hover:bg-violet-50/40">
                    {config.columns.map((col, index) => <td key={col.label} className="px-6 py-4 text-sm text-slate-600">{index === 0 ? <span className="font-semibold text-slate-800">{displayValue(row, col)}</span> : displayValue(row, col)}</td>)}
                    <td className="px-6 py-4"><div className="flex justify-end gap-2">
                      <button onClick={() => openEdit(row)} title="Edit" className="rounded-lg p-2 text-slate-400 transition hover:bg-violet-100 hover:text-violet-700"><Pencil size={17} /></button>
                      <button onClick={() => remove(row)} title="Delete" className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"><Trash2 size={17} /></button>
                    </div></td>
                  </tr>
                ))}
                {filteredRows.length === 0 && <tr><td colSpan={config.columns.length + 1} className="px-6 py-14 text-center"><p className="font-semibold text-slate-700">No records found</p><p className="mt-1 text-sm text-slate-500">Try another search or create a new record.</p></td></tr>}
              </tbody>
            </table>
          </div>
        )}
        {!loading && !error && <div className="border-t border-slate-100 px-6 py-4 text-sm text-slate-500">Showing {filteredRows.length} of {rows.length} records · CampusFlow</div>}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/40 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div><h2 className="text-lg font-bold text-slate-800">{editing ? "Edit" : "Add"} {config.title.endsWith("s") ? config.title.slice(0, -1) : config.title}</h2><p className="mt-1 text-sm text-slate-500">Enter the record details below.</p></div>
              <button onClick={() => setModalOpen(false)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"><X size={20} /></button>
            </div>
            <form onSubmit={submit} className="space-y-5 p-6">
              {error && <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
              <div className="grid gap-4 sm:grid-cols-2">
                {config.fields.map(field => {
                  const value = form[field.name] ?? "";
                  const common = { id: field.name, name: field.name, value, required: field.required, maxLength: field.maxLength, onChange: e => setForm(prev => ({ ...prev, [field.name]: e.target.value })), className: inputClass };
                  return <div key={field.name} className={field.type === "textarea" ? "sm:col-span-2" : ""}>
                    <label htmlFor={field.name} className="mb-1.5 block text-sm font-semibold text-slate-700">{field.label}{field.required && <span className="text-red-500"> *</span>}</label>
                    {field.type === "lookup" ? (
                      <select {...common}><option value="">Select {field.label.toLowerCase()}</option>{(lookups[field.source] || []).map(option => <option key={option[field.value]} value={option[field.value]}>{typeof field.text === "function" ? field.text(option) : option[field.text]}</option>)}</select>
                    ) : field.type === "select" ? (
                      <select {...common}><option value="">Select {field.label.toLowerCase()}</option>{field.options.map(option => <option key={option} value={option}>{option}</option>)}</select>
                    ) : field.type === "textarea" ? (
                      <textarea {...common} rows={3} />
                    ) : (
                      <input {...common} type={field.type || "text"} min={field.min} max={field.max} step={field.step} />
                    )}
                  </div>;
                })}
              </div>
              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button type="button" onClick={() => setModalOpen(false)} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">Cancel</button>
                <button type="submit" disabled={saving} className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-60">{saving ? "Saving..." : editing ? "Save changes" : "Create record"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
