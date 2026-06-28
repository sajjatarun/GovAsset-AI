import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../lib/api";
import { Button, Field } from "../components/ui";

export function ComplaintsPage() {
  const qc = useQueryClient();
  const { data: assets = [] } = useQuery({ queryKey: ["assets"], queryFn: api.assets });
  const { data: complaints = [] } = useQuery({ queryKey: ["complaints"], queryFn: api.complaints });
  const [form, setForm] = useState({ assetId: "", citizenName: "", description: "" });
  const create = useMutation({ mutationFn: api.complaint, onSuccess: () => qc.invalidateQueries({ queryKey: ["complaints"] }) });
  return <div className="grid gap-5">
    <form className="panel grid gap-3 p-4 md:grid-cols-4" onSubmit={e => { e.preventDefault(); create.mutate({ ...form, assetId: form.assetId || assets[0]?.id }); }}>
      <Field label="Asset"><select className="input" value={form.assetId} onChange={e => setForm({ ...form, assetId: e.target.value })}>{assets.map(a => <option value={a.id} key={a.id}>{a.name}</option>)}</select></Field>
      <Field label="Citizen"><input className="input" value={form.citizenName} onChange={e => setForm({ ...form, citizenName: e.target.value })} required /></Field>
      <Field label="Description"><input className="input" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required minLength={10} /></Field>
      <div className="flex items-end"><Button type="submit">Submit Complaint</Button></div>
    </form>
    <section className="panel overflow-hidden"><table className="w-full text-sm"><thead className="bg-slate-50"><tr><th className="table-head p-3">Citizen</th><th className="table-head">Description</th><th className="table-head">Status</th><th className="table-head">Priority</th></tr></thead><tbody>{complaints.map(c => <tr className="border-t border-border" key={c.id}><td className="p-3">{c.citizenName}</td><td>{c.description}</td><td>{c.status}</td><td>{c.priority}</td></tr>)}</tbody></table></section>
  </div>;
}
