import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, CircleMarker, Popup, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";

function FitBounds({ points }) {
  const map = useMap();
  const key = points.map((p) => p.join(",")).join("|");
  useEffect(() => {
    if (points.length === 1) map.setView(points[0], 13);
    else if (points.length > 1) map.fitBounds(points, { padding: [40, 40] });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, key]);
  return null;
}

// A driver's own trip — pickup, destination, and (if sharing) their current position.
export default function TripMap({ pickup, destination, driverLocation }) {
  const points = useMemo(() => {
    const pts = [];
    if (pickup) pts.push([Number(pickup.lat), Number(pickup.lng)]);
    if (destination) pts.push([Number(destination.lat), Number(destination.lng)]);
    if (driverLocation) pts.push([Number(driverLocation.lat), Number(driverLocation.lng)]);
    return pts;
  }, [pickup, destination, driverLocation]);

  if (points.length === 0) {
    return <p className="muted">Trip map isn't available yet.</p>;
  }

  return (
    <MapContainer center={points[0]} zoom={12} style={{ height: "280px", borderRadius: "10px" }}>
      <TileLayer attribution="&copy; OpenStreetMap" url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FitBounds points={points} />
      {pickup && (
        <CircleMarker
          center={[Number(pickup.lat), Number(pickup.lng)]}
          radius={9}
          pathOptions={{ color: "#0f766e", fillColor: "#0f766e", fillOpacity: 0.85 }}
        >
          <Popup>Pickup</Popup>
        </CircleMarker>
      )}
      {destination && (
        <CircleMarker
          center={[Number(destination.lat), Number(destination.lng)]}
          radius={9}
          pathOptions={{ color: "#b45309", fillColor: "#b45309", fillOpacity: 0.85 }}
        >
          <Popup>Destination</Popup>
        </CircleMarker>
      )}
      {driverLocation && (
        <CircleMarker
          center={[Number(driverLocation.lat), Number(driverLocation.lng)]}
          radius={7}
          pathOptions={{ color: "#1d4ed8", fillColor: "#1d4ed8", fillOpacity: 0.9 }}
        >
          <Popup>You</Popup>
        </CircleMarker>
      )}
    </MapContainer>
  );
}
