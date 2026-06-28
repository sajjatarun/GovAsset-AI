import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../lib/api";
import { Button, Field } from "../components/ui";

export function OperationsPage() {
  const qc = useQueryClient();
  const { data: assets = [] } = useQuery({ queryKey: ["assets"], queryFn: api.assets });
  const { data: inspections = [] } = useQuery({ queryKey: ["inspections"], queryFn: api.inspections });
  const { data: workOrders = [] } = useQuery({ queryKey: ["workOrders"], queryFn: api.workOrders });
  const [inspection, setInspection] = useState({ assetId: "", inspectedOn: new Date().toISOString().slice(0, 10), conditionScore: 80, notes: "" });
  const [work, setWork] = useState({ assetId: "", contractorName: "", scheduledDate: new Date().toISOString().slice(0, 10), budgetAmount: 0 });
  const addInspection = useMutation({ mutationFn: api.inspection, onSuccess: () => qc.invalidateQueries({ queryKey: ["inspections"] }) });
  const addWork = useMutation({ mutationFn: api.workOrder, onSuccess: () => qc.invalidateQueries({ queryKey: ["workOrders"] }) });
  return <div className="grid gap-5 xl:grid-cols-2">
    <section className="panel p-4"><h2 className="font-semibold">Inspection Module</h2><form className="mt-3 grid gap-3" onSubmit={e => { e.preventDefault(); addInspection.mutate({ ...inspection, assetId: inspection.assetId || assets[0]?.id }); }}>
      <Field label="Asset"><select className="input" value={inspection.assetId} onChange={e => setInspection({ ...inspection, assetId: e.target.value })}>{assets.map(a => <option value={a.id} key={a.id}>{a.name}</option>)}</select></Field>
      <Field label="Date"><input className="input" type="date" value={inspection.inspectedOn} onChange={e => setInspection({ ...inspection, inspectedOn: e.target.value })} /></Field>
      <Field label="Condition Score"><input className="input" type="number" min={0} max={100} value={inspection.conditionScore} onChange={e => setInspection({ ...inspection, conditionScore: Number(e.target.value) })} /></Field>
      <Field label="Notes"><textarea className="input h-24 py-2" value={inspection.notes} onChange={e => setInspection({ ...inspection, notes: e.target.value })} required /></Field><Button>Create Inspection</Button></form>
      <ul className="mt-4 grid gap-2">{inspections.map(i => <li className="rounded-md border border-border p-3 text-sm" key={i.id}>{i.inspectedOn}: score {i.conditionScore} - {i.notes}</li>)}</ul></section>
    <section className="panel p-4"><h2 className="font-semibold">Maintenance Scheduler and Budget</h2><form className="mt-3 grid gap-3" onSubmit={e => { e.preventDefault(); addWork.mutate({ ...work, assetId: work.assetId || assets[0]?.id }); }}>
      <Field label="Asset"><select className="input" value={work.assetId} onChange={e => setWork({ ...work, assetId: e.target.value })}>{assets.map(a => <option value={a.id} key={a.id}>{a.name}</option>)}</select></Field>
      <Field label="Contractor"><input className="input" value={work.contractorName} onChange={e => setWork({ ...work, contractorName: e.target.value })} required /></Field>
      <Field label="Scheduled Date"><input className="input" type="date" value={work.scheduledDate} onChange={e => setWork({ ...work, scheduledDate: e.target.value })} /></Field>
      <Field label="Budget"><input className="input" type="number" min={1} value={work.budgetAmount} onChange={e => setWork({ ...work, budgetAmount: Number(e.target.value) })} /></Field><Button>Create Work Order</Button></form>
      <ul className="mt-4 grid gap-2">{workOrders.map(w => <li className="rounded-md border border-border p-3 text-sm" key={w.id}>{w.contractorName}: {w.status} - {Number(w.budgetAmount).toLocaleString()}</li>)}</ul></section>
  </div>;
}
