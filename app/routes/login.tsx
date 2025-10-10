import type { Route } from "./+types/login";
import * as React from "react";
import { useAuth } from "../context/auth";
import { Navigate } from "react-router";

export function meta({}: Route.MetaArgs) {
  return [{ title: "Login" }];
}

export default function Login() {
  const { auth, setAuth } = useAuth();
  const [role, setRole] = React.useState(auth.role);
  const [patientId, setPatientId] = React.useState(auth.patientId || "");
  const [physicianId, setPhysicianId] = React.useState(auth.physicianId || "");
  const [submitted, setSubmitted] = React.useState(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setAuth({ role, patientId: patientId || undefined, physicianId: physicianId || undefined });
    setSubmitted(true);
  }

  if (submitted) return <Navigate to="/analytics" replace />;

  return (
    <main className="max-w-md mx-auto p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Login (Local)</h1>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="block text-sm mb-1" htmlFor="role">Role</label>
          <select id="role" value={role} onChange={e=>setRole(e.target.value as any)} className="w-full border rounded-md p-2">
            <option value="admin">Admin</option>
            <option value="patient">Patient</option>
            <option value="physician">Physician</option>
          </select>
        </div>

        {role === "patient" && (
          <div>
            <label className="block text-sm mb-1" htmlFor="pid">Patient ID</label>
            <input id="pid" type="number" min={1} value={patientId} onChange={e=>setPatientId(e.target.value)} className="w-full border rounded-md p-2" />
          </div>
        )}

        {role === "physician" && (
          <div>
            <label className="block text-sm mb-1" htmlFor="phid">Physician ID</label>
            <input id="phid" type="number" min={1} value={physicianId} onChange={e=>setPhysicianId(e.target.value)} className="w-full border rounded-md p-2" />
          </div>
        )}

        <button className="w-full border rounded-md p-2 bg-gray-100 hover:bg-gray-200">Continue</button>
      </form>
    </main>
  );
}
