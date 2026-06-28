import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";

export function AuditPage() {
  const { data = [], error } = useQuery({ queryKey: ["audit"], queryFn: api.audit });
  if (error) return <p className="text-red-700">Audit access requires an ADMIN role.</p>;
  return <section className="panel overflow-hidden">
    <table className="w-full text-sm"><thead className="bg-slate-50"><tr><th className="table-head p-3">Actor</th><th className="table-head">Action</th><th className="table-head">Resource</th><th className="table-head">Metadata</th></tr></thead>
    <tbody>{data.map((row, index) => {
      const item = row as Record<string, string>;
      return <tr className="border-t border-border" key={item.id ?? index}><td className="p-3">{item.actor}</td><td>{item.action}</td><td>{item.resourceType}:{item.resourceId}</td><td>{item.metadata}</td></tr>;
    })}</tbody></table>
  </section>;
}
