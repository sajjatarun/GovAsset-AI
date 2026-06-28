import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { api } from "../lib/api";
import { Button, Field } from "../components/ui";

export function AssetsPage() {
  const qc = useQueryClient();
  const { data = [] } = useQuery({ queryKey: ["assets"], queryFn: api.assets });
  const create = useMutation({ mutationFn: api.asset, onSuccess: () => qc.invalidateQueries({ queryKey: ["assets"] }) });
  const remove = useMutation({ mutationFn: api.deleteAsset, onSuccess: () => qc.invalidateQueries({ queryKey: ["assets"] }) });
  const [form, setForm] = useState({ assetCode: "", name: "", category: "Road", replacementValue: 0, latitude: 12.9716, longitude: 77.5946, ward: "" });
  return <div className="grid gap-5">
    <form className="panel grid gap-3 p-4 md:grid-cols-4" onSubmit={e => { e.preventDefault(); create.mutate(form); }}>
      <Field label="Code"><input className="input" value={form.assetCode} onChange={e => setForm({ ...form, assetCode: e.target.value })} required /></Field>
      <Field label="Name"><input className="input" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required /></Field>
      <Field label="Category"><select className="input" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}><option>Road</option><option>Bridge</option><option>Streetlight</option><option>Drainage</option><option>Building</option></select></Field>
      <Field label="Value"><input className="input" type="number" value={form.replacementValue} onChange={e => setForm({ ...form, replacementValue: Number(e.target.value) })} required min={1} /></Field>
      <Field label="Latitude"><input className="input" type="number" step="0.000001" value={form.latitude} onChange={e => setForm({ ...form, latitude: Number(e.target.value) })} required /></Field>
      <Field label="Longitude"><input className="input" type="number" step="0.000001" value={form.longitude} onChange={e => setForm({ ...form, longitude: Number(e.target.value) })} required /></Field>
      <Field label="Ward"><input className="input" value={form.ward} onChange={e => setForm({ ...form, ward: e.target.value })} required /></Field>
      <div className="flex items-end"><Button type="submit">Register Asset</Button></div>
    </form>
    {create.isError && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{create.error instanceof Error ? create.error.message : "Unable to register asset. Use an ADMIN or ASSET_MANAGER account."}</p>}
    {create.isSuccess && <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">Asset registered successfully. QR code was generated and saved to MinIO.</p>}
    {remove.isError && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{remove.error instanceof Error ? remove.error.message : "Unable to delete asset."}</p>}
    <section className="panel overflow-hidden">
      <table className="w-full text-sm"><thead className="bg-slate-50"><tr><th className="table-head p-3">Code</th><th className="table-head">Name</th><th className="table-head">Category</th><th className="table-head">Health</th><th className="table-head">Value</th><th /></tr></thead>
      <tbody>{data.map(asset => <tr key={asset.id} className="border-t border-border"><td className="p-3 font-medium">{asset.assetCode}</td><td>{asset.name}</td><td>{asset.category}</td><td>{asset.healthScore.toFixed(1)}</td><td>{Number(asset.replacementValue).toLocaleString()}</td><td><Button variant="muted" onClick={() => remove.mutate(asset.id)}><Trash2 size={16} /></Button></td></tr>)}</tbody></table>
    </section>
  </div>;
}
