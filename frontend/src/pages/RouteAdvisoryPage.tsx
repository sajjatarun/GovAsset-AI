import { useMutation } from "@tanstack/react-query";
import { AlertTriangle, LocateFixed, Route } from "lucide-react";
import { useMemo, useState } from "react";
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer } from "react-leaflet";
import { Button, Field, Stat } from "../components/ui";
import { api } from "../lib/api";
import { useI18n } from "../lib/i18n";
import type { RouteAdvisory, RoutePoint } from "../types/api";

type GeoResult = { lat: string; lon: string; display_name: string };
type OsrmRoute = { routes: { distance: number; duration: number; geometry: { coordinates: [number, number][] } }[] };

async function geocode(query: string): Promise<GeoResult> {
  const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`);
  const data = await response.json() as GeoResult[];
  if (!data[0]) throw new Error(`Location not found: ${query}`);
  return data[0];
}

async function osrmRoute(source: GeoResult, destination: GeoResult) {
  const url = `https://router.project-osrm.org/route/v1/driving/${source.lon},${source.lat};${destination.lon},${destination.lat}?overview=full&geometries=geojson&alternatives=true`;
  const response = await fetch(url);
  const data = await response.json() as OsrmRoute;
  if (!data.routes?.[0]) throw new Error("Route service unavailable");
  const route = data.routes[0];
  return {
    route: route.geometry.coordinates.map(([longitude, latitude]) => ({ latitude, longitude })),
    distanceKm: route.distance / 1000,
    durationMinutes: route.duration / 60
  };
}

function color(risk: string) {
  if (risk === "critical") return "#d14f3f";
  if (risk === "elevated") return "#f0a21c";
  return "#10806f";
}

export function RouteAdvisoryPage() {
  const { t, language } = useI18n();
  const [source, setSource] = useState("MG Road Bengaluru");
  const [destination, setDestination] = useState("Cubbon Park Bengaluru");
  const [route, setRoute] = useState<RoutePoint[]>([]);
  const [advisory, setAdvisory] = useState<RouteAdvisory | null>(null);
  const [error, setError] = useState("");
  const center = useMemo(() => route[0] ? [route[0].latitude, route[0].longitude] as [number, number] : [12.9716, 77.5946] as [number, number], [route]);
  const analyze = useMutation({
    mutationFn: async () => {
      setError("");
      const sourceGeo = await geocode(source);
      const destinationGeo = await geocode(destination);
      const routeData = await osrmRoute(sourceGeo, destinationGeo);
      setRoute(routeData.route);
      return api.routeAdvisory({ source, destination, language, ...routeData });
    },
    onSuccess: setAdvisory,
    onError: err => setError(err instanceof Error ? err.message : "Unable to analyze route")
  });
  return <div className="grid gap-5">
    <form className="panel grid gap-3 p-4 md:grid-cols-[1fr_1fr_auto]" onSubmit={e => { e.preventDefault(); analyze.mutate(); }}>
      <Field label={t("route.source")}><input className="input" value={source} onChange={e => setSource(e.target.value)} required /></Field>
      <Field label={t("route.destination")}><input className="input" value={destination} onChange={e => setDestination(e.target.value)} required /></Field>
      <div className="flex items-end"><Button type="submit" disabled={analyze.isPending}><Route size={16} /> {t("route.analyze")}</Button></div>
    </form>
    {error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{error}</p>}
    {advisory && <div className="grid gap-4 md:grid-cols-4">
      <Stat label={t("route.health")} value={`${advisory.routeHealthScore}/100`} />
      <Stat label={t("route.risk")} value={`${advisory.routeRiskScore}/100`} />
      <Stat label={t("route.delay")} value={`${advisory.estimatedDelayMinutes} min`} />
      <Stat label={t("route.assets")} value={advisory.affectedAssets} />
    </div>}
    <section className="panel p-3">
      <MapContainer key={`${center[0]}-${center[1]}-${route.length}`} center={center} zoom={13} scrollWheelZoom>
        <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {route.length > 0 && <Polyline positions={route.map(p => [p.latitude, p.longitude])} pathOptions={{ color: "#3978a8", weight: 6 }} />}
        {route[0] && <Marker position={[route[0].latitude, route[0].longitude]}><Popup>{source}</Popup></Marker>}
        {route.at(-1) && <Marker position={[route.at(-1)!.latitude, route.at(-1)!.longitude]}><Popup>{destination}</Popup></Marker>}
        {advisory?.assets.map(asset => <CircleMarker key={asset.id} center={[asset.latitude, asset.longitude]} radius={9} pathOptions={{ color: color(asset.riskLevel), fillColor: color(asset.riskLevel), fillOpacity: 0.8 }}>
          <Popup><strong>{asset.name}</strong><br />{asset.category}<br />{t("route.health")}: {asset.healthScore.toFixed(1)}<br />{asset.activeComplaints} complaints<br />{asset.ongoingMaintenance} maintenance</Popup>
        </CircleMarker>)}
      </MapContainer>
    </section>
    {advisory && <div className="grid gap-5 lg:grid-cols-2">
      <section className="panel p-4"><h2 className="flex items-center gap-2 font-semibold"><AlertTriangle size={18} /> {t("route.alerts")}</h2><ul className="mt-3 grid gap-2">{advisory.criticalAlerts.length ? advisory.criticalAlerts.map(alert => <li className="rounded-md border border-border p-3 text-sm" key={alert}>{alert}</li>) : <li className="text-sm text-muted">{t("route.noAlerts")}</li>}</ul></section>
      <section className="panel p-4"><h2 className="flex items-center gap-2 font-semibold"><LocateFixed size={18} /> {t("route.alternative")}</h2><p className="mt-3 text-sm">{advisory.alternativeRoute.reason}</p><p className="mt-3 font-semibold">+{advisory.alternativeRoute.extraMinutes} min, risk {advisory.alternativeRoute.riskScore}/100</p></section>
      <section className="panel p-4 lg:col-span-2"><h2 className="font-semibold">{t("route.summary")}</h2><p className="mt-3">{advisory.infrastructureSummary}</p><p className="mt-2 text-primary">{advisory.recommendation}</p></section>
    </div>}
  </div>;
}
