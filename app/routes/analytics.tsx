import type { Route } from "./+types/analytics";
import * as React from "react";
import { fetchTopDrugs, type Role, type TopDrug } from "../lib/api";
import { TopDrugsChart } from "../components/TopDrugsChart";
import { useAuth } from "../context/auth";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Top Drugs Analytics" }];
}

export default function Analytics() {
  const { auth } = useAuth();
  const [role, setRole] = React.useState<Role>(auth.role);
  const [patientId, setPatientId] = React.useState(auth.patientId || "");
  const [physicianId, setPhysicianId] = React.useState(auth.physicianId || "");
  const [from, setFrom] = React.useState("2025-01-01");
  const [to, setTo] = React.useState("2025-12-31");
  const [limit, setLimit] = React.useState(5);

  const [rows, setRows] = React.useState<TopDrug[]>([]);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [last, setLast] = React.useState<string | null>(null);

  async function onSubmit(e?: React.FormEvent) {
    e?.preventDefault?.();
    if (from > to) { setError("From date must be before To date"); return; }
    setError(null);
    setLoading(true);
    try {
      const data = await fetchTopDrugs({ from, to, limit, role, patientId, physicianId });
      const src = Array.isArray(data) ? data : [];
      const normalized = src.map((d: any) => ({
        drug_id: d.drug_id ?? d.DrugID ?? 0,
        name: d.name ?? d.Name ?? "",
        total_qty: d.total_qty ?? d.TotalQty ?? 0,
      }));
      normalized.sort((a,b) => b.total_qty - a.total_qty);
      setRows(normalized.slice(0, limit));
      setLast(`${from} → ${to} (limit ${limit}, role ${role})`);
    } catch (err: any) {
      setError(String(err?.message || err));
    } finally {
      setLoading(false);
    }
  }

  React.useEffect(() => { onSubmit(); }, []);

  return (
    <main className="max-w-5xl mx-auto p-4 space-y-4">
      <h1 className="text-2xl font-semibold">Top Drugs Analytics</h1>

      <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 items-end">
        <div>
          <label className="block text-sm mb-1" htmlFor="role">Role</label>
          <select id="role" value={role} onChange={e=>setRole(e.target.value as Role)} className="w-full border rounded-md p-2">
            <option value="admin">Admin</option>
            <option value="patient">Patient</option>
            <option value="physician">Physician</option>
          </select>
        </div>

        {role === "patient" && (
          <div>
            <label className="block text-sm mb-1" htmlFor="patient">Patient ID</label>
            <input id="patient" value={patientId} onChange={e=>setPatientId(e.target.value)} className="w-full border rounded-md p-2" placeholder="e.g., 1" />
          </div>
        )}

        {role === "physician" && (
          <div>
            <label className="block text-sm mb-1" htmlFor="physician">Physician ID</label>
            <input id="physician" value={physicianId} onChange={e=>setPhysicianId(e.target.value)} className="w-full border rounded-md p-2" placeholder="e.g., 1" />
          </div>
        )}

        <div>
          <label className="block text-sm mb-1" htmlFor="from">From</label>
          <input id="from" type="date" value={from} onChange={e=>setFrom(e.target.value)} className="w-full border rounded-md p-2" />
        </div>
        <div>
          <label className="block text-sm mb-1" htmlFor="to">To</label>
          <input id="to" type="date" value={to} onChange={e=>setTo(e.target.value)} className="w-full border rounded-md p-2" />
        </div>
        <div>
          <label className="block text-sm mb-1" htmlFor="limit">Limit</label>
          <input id="limit" type="number" min={1} max={20} value={limit} onChange={e=>setLimit(Number(e.target.value))} className="w-full border rounded-md p-2" />
        </div>

        <div className="sm:col-span-2 md:col-span-3 lg:col-span-1">
          <button type="submit" disabled={loading} className="w-full border rounded-md p-2 bg-gray-100 hover:bg-gray-200">
            {loading ? "Loading…" : "Apply"}
          </button>
        </div>
      </form>

      {error && <div role="alert" className="text-red-600">{error}</div>}
      {last && !error && <div className="text-sm text-gray-500">Last query: {last}</div>}

      <TopDrugsChart rows={rows} />

      <section className="mt-4" aria-label="Results">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left border-b p-2">Drug</th>
              <th className="text-right border-b p-2">Total Qty</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(r => (
              <tr key={r.drug_id + r.name}>
                <td className="border-b p-2">{r.name}</td>
                <td className="border-b p-2 text-right">{r.total_qty}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  );
}