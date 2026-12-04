
export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  background,
}) {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-semibold text-gray-500">{title}</p>
          <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-[#29234b]">
            {value}
          </h3>
        </div>

        <div
          className="flex h-12 w-12 items-center justify-center rounded-2xl"
          style={{ backgroundColor: background, color }}
        >
          <Icon size={23} />
        </div>
      </div>

      <p className="mt-4 text-xs font-medium text-gray-400">{subtitle}</p>
    </div>
  );
}
