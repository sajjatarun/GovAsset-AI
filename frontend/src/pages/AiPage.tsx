import { useMutation, useQuery } from "@tanstack/react-query";
import { BrainCircuit } from "lucide-react";
import { useState } from "react";
import { api } from "../lib/api";
import { Button, Field } from "../components/ui";

const models = ["asset-health-score", "predictive-maintenance", "budget-forecasting", "fraud-detection", "contractor-risk", "climate-risk", "digital-twin", "satellite-monitoring", "utility-coordination", "recommendation-engine"];

export function AiPage() {
  const { data: assets = [] } = useQuery({ queryKey: ["assets"], queryFn: api.assets });
  const [assetId, setAssetId] = useState("");
  const [type, setType] = useState(models[0]);
  const prediction = useMutation({ mutationFn: () => api.predict(type, assetId || assets[0]?.id) });
  return <div className="grid gap-5">
    <section className="panel grid gap-3 p-4 md:grid-cols-3">
      <Field label="Model"><select className="input" value={type} onChange={e => setType(e.target.value)}>{models.map(m => <option key={m}>{m}</option>)}</select></Field>
      <Field label="Asset"><select className="input" value={assetId} onChange={e => setAssetId(e.target.value)}>{assets.map(a => <option value={a.id} key={a.id}>{a.name}</option>)}</select></Field>
      <div className="flex items-end"><Button onClick={() => prediction.mutate()}><BrainCircuit size={16} /> Run AI Prediction</Button></div>
    </section>
    {prediction.data && <section className="panel p-5"><p className="text-sm text-muted">{prediction.data.type}</p><p className="mt-2 text-5xl font-bold">{prediction.data.score.toFixed(2)}</p><p className="mt-3 text-lg">{prediction.data.recommendation}</p></section>}
    <section className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{models.map(model => <button key={model} onClick={() => { setType(model); prediction.mutate(); }} className="panel p-4 text-left font-semibold hover:border-primary">{model}</button>)}</section>
  </div>;
}
