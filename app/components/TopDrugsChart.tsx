import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { TopDrug } from "../lib/api";

export function TopDrugsChart({ rows }: { rows: TopDrug[] }) {
  const safe = Array.isArray(rows) ? rows : [];
  const data = safe.map(r => ({ name: r.name, qty: r.total_qty }));
  if (safe.length === 0) {
    return (
      <div className="w-full h-[360px] flex items-center justify-center
                      bg-white dark:bg-zinc-900 border border-gray-200 dark:border-gray-800 rounded-2xl">
        <span className="text-sm text-gray-500">No data for the selected filters</span>
      </div>
    );
  }
  return (
    <div className="w-full h-[360px] bg-white dark:bg-zinc-900 border border-gray-200 dark:border-gray-800 rounded-2xl p-4">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis allowDecimals={false} />
          <Tooltip />
          <Bar dataKey="qty" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
