import { ArcElement, BarElement, CategoryScale, Chart as ChartJS, Legend, LinearScale, Tooltip } from "chart.js";
import { motion } from "framer-motion";
import { Bar, Doughnut } from "react-chartjs-2";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { Stat } from "../components/ui";

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function labels(rows: unknown[]) { return rows.map(row => String((row as unknown[])[0])); }
function values(rows: unknown[], index: number) { return rows.map(row => Number((row as unknown[])[index] ?? 0)); }

export function DashboardPage() {
  const { data, isLoading, error } = useQuery({ queryKey: ["dashboard"], queryFn: api.dashboard });
  if (isLoading) return <p>Loading dashboard</p>;
  if (error || !data) return <p className="text-red-700">Dashboard API unavailable</p>;
  return <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="grid gap-5">
    <div className="grid gap-4 md:grid-cols-4">
      <Stat label="Assets" value={data.assets} />
      <Stat label="Complaints" value={data.complaints} />
      <Stat label="Inspections" value={data.inspections} />
      <Stat label="Work Orders" value={data.workOrders} />
    </div>
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="panel p-4"><h2 className="font-semibold">Asset Portfolio</h2><Bar data={{ labels: labels(data.categorySummary), datasets: [{ label: "Assets", data: values(data.categorySummary, 1), backgroundColor: "#10806f" }, { label: "Avg Health", data: values(data.categorySummary, 2), backgroundColor: "#f0a21c" }] }} /></section>
      <section className="panel p-4"><h2 className="font-semibold">Complaint Status</h2><Doughnut data={{ labels: labels(data.complaintSummary), datasets: [{ data: values(data.complaintSummary, 1), backgroundColor: ["#10806f", "#f0a21c", "#d14f3f", "#3978a8"] }] }} /></section>
    </div>
    <section className="panel p-4"><h2 className="font-semibold">Contractor Performance</h2><Bar data={{ labels: labels(data.contractorSummary), datasets: [{ label: "Work Orders", data: values(data.contractorSummary, 1), backgroundColor: "#3978a8" }, { label: "Budget", data: values(data.contractorSummary, 2), backgroundColor: "#a05a2c" }] }} /></section>
  </motion.div>;
}
