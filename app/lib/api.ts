export type Role = "admin" | "patient" | "physician";
export interface TopDrug { drug_id: number; name: string; total_qty: number }

export async function fetchTopDrugs(params: {
  from: string; to: string; limit?: number; role: Role; patientId?: string; physicianId?: string;
}) {
  const qs = new URLSearchParams({ from: params.from, to: params.to, limit: String(params.limit ?? 5) });
  const headers = new Headers();
  headers.set("X-Role", params.role);
  if (params.role === "patient" && params.patientId) headers.set("X-Patient-ID", params.patientId);
  if (params.role === "physician" && params.physicianId) headers.set("X-Physician-ID", params.physicianId);

  const res = await fetch(`/api/analytics/top-drugs?${qs.toString()}`, { headers });
  if (!res.ok) throw new Error(`API ${res.status}: ${await res.text().catch(()=> "")}`);
  const json = await res.json();
  return Array.isArray(json) ? json : [];
}
