import { useQuery } from "@tanstack/react-query";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { api } from "../lib/api";

export function MapPage() {
  const { data = [] } = useQuery({ queryKey: ["assets"], queryFn: api.assets });
  const center = data[0] ? [data[0].latitude, data[0].longitude] as [number, number] : [12.9716, 77.5946] as [number, number];
  return <div className="grid gap-4">
    <section className="panel p-3"><MapContainer center={center} zoom={13} scrollWheelZoom>
      <TileLayer attribution="&copy; OpenStreetMap contributors" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      {data.map(asset => <Marker key={asset.id} position={[asset.latitude, asset.longitude]}><Popup><strong>{asset.name}</strong><br />{asset.category}<br />Health {asset.healthScore.toFixed(1)}</Popup></Marker>)}
    </MapContainer></section>
  </div>;
}
