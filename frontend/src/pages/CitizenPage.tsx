import { useMutation, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../lib/api";
import { enqueue, flushQueue } from "../lib/offline";
import { Button, Field } from "../components/ui";

export function CitizenPage() {
  const { data: assets = [] } = useQuery({ queryKey: ["assets"], queryFn: api.assets });
  const [form, setForm] = useState({ assetId: "", citizenName: "", description: "" });
  const [message, setMessage] = useState("");
  const complaint = useMutation({ mutationFn: api.citizenComplaint, onSuccess: data => setMessage(`Complaint ${data.id} submitted with priority ${data.priority}`) });
  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const payload = { ...form, assetId: form.assetId || assets[0]?.id };
    if (!navigator.onLine) {
      enqueue("/citizen/complaints", payload);
      setMessage("Complaint saved offline and will sync when connectivity returns");
      return;
    }
    complaint.mutate(payload);
  }
  async function sync() {
    const remaining = await flushQueue(item => api.citizenComplaint(item.payload as { assetId: string; citizenName: string; description: string }).then(() => undefined));
    setMessage(remaining === 0 ? "Offline queue synchronized" : `${remaining} records still pending`);
  }
  return <div className="grid gap-5">
    <form className="panel grid gap-3 p-4" onSubmit={submit}>
      <Field label="Asset"><select className="input" value={form.assetId} onChange={e => setForm({ ...form, assetId: e.target.value })}>{assets.map(a => <option value={a.id} key={a.id}>{a.name}</option>)}</select></Field>
      <Field label="Name"><input className="input" value={form.citizenName} onChange={e => setForm({ ...form, citizenName: e.target.value })} required /></Field>
      <Field label="Issue"><textarea className="input h-28 py-2" value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} required minLength={10} /></Field>
      <div className="flex gap-3"><Button type="submit">Submit Public Complaint</Button><Button type="button" variant="muted" onClick={sync}>Sync Offline Queue</Button></div>
      {message && <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">{message}</p>}
    </form>
  </div>;
}
