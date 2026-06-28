import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../lib/api";
import { Button, Field } from "../components/ui";

export function DocumentsPage() {
  const qc = useQueryClient();
  const { data: assets = [] } = useQuery({ queryKey: ["assets"], queryFn: api.assets });
  const { data: documents = [] } = useQuery({ queryKey: ["documents"], queryFn: api.documents });
  const [assetId, setAssetId] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const upload = useMutation({ mutationFn: () => api.upload(assetId || assets[0]?.id, file!), onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }) });
  async function openDocument(id: string) {
    const { url } = await api.documentUrl(id);
    window.open(url, "_blank", "noopener,noreferrer");
  }
  return <div className="grid gap-5">
    <form className="panel grid gap-3 p-4 md:grid-cols-3" onSubmit={e => { e.preventDefault(); if (file) upload.mutate(); }}>
      <Field label="Asset"><select className="input" value={assetId} onChange={e => setAssetId(e.target.value)}>{assets.map(a => <option value={a.id} key={a.id}>{a.name}</option>)}</select></Field>
      <Field label="Document"><input className="input pt-2" type="file" accept=".pdf,image/png,image/jpeg,image/webp" onChange={e => setFile(e.target.files?.[0] ?? null)} required /></Field>
      <div className="flex items-end"><Button type="submit">Upload to MinIO</Button></div>
    </form>
    <section className="panel overflow-hidden"><table className="w-full text-sm"><thead className="bg-slate-50"><tr><th className="table-head p-3">File</th><th className="table-head">Type</th><th className="table-head">Size</th><th /></tr></thead><tbody>{documents.map(d => <tr className="border-t border-border" key={d.id}><td className="p-3">{d.filename}</td><td>{d.contentType}</td><td>{d.sizeBytes.toLocaleString()}</td><td><Button variant="muted" onClick={() => openDocument(d.id)}>Open</Button></td></tr>)}</tbody></table></section>
  </div>;
}
