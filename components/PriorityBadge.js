export default function PriorityBadge({ priority }) {
  if (priority === "High") {
    return <span className="rounded px-2 py-1 text-xs bg-red-100 text-red-700">High</span>;
  }
  if (priority === "Medium") {
    return <span className="rounded px-2 py-1 text-xs bg-amber-100 text-amber-700">Medium</span>;
  }
  return <span className="rounded px-2 py-1 text-xs bg-emerald-100 text-emerald-700">Low</span>;
}
