
"use client";

import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import { useEffect, useState } from "react";
import * as L from "leaflet";
import type { FeatureCollection } from "geojson";

import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  GeoJSON,
  useMap,
} from "react-leaflet";

type Props = {
  lat: number;
  lng: number;
  locationLabel: string;
  apiKey: string;
};

type TravelMode = "drive" | "walk" | "bicycle";

type RouteProperties = {
  distance?: number;
  time?: number;
  distance_units?: string;
};

function FitRoute({ route }: { route: FeatureCollection | null }) {
  const map = useMap();

  useEffect(() => {
    if (!route) return;

    const bounds = L.geoJSON(route).getBounds();

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [route, map]);

  return null;
}

export default function PropertyMapContent({
  lat,
  lng,
  locationLabel,
  apiKey,
}: Props) {
  const [travelMode, setTravelMode] = useState<TravelMode>("drive");
  const [route, setRoute] = useState<FeatureCollection | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [origin, setOrigin] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  async function getDirections() {
    setLoading(true);
    setError("");
    setRoute(null);

    if (!navigator.geolocation) {
      setError("Your browser does not support GPS location.");
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const userLocation = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setOrigin(userLocation);

        try {
          const params = new URLSearchParams({
            waypoints: `${userLocation.lat},${userLocation.lng}|${lat},${lng}`,
            mode: travelMode,
            format: "geojson",
            apiKey,
          });

          const response = await fetch(
            `https://api.geoapify.com/v1/routing?${params.toString()}`
          );

          const result = await response.json();

          if (!response.ok) {
            throw new Error(
              result.message || "Unable to calculate the route."
            );
          }

          if (!result.features || result.features.length === 0) {
            throw new Error("No route was found to this property.");
          }

          setRoute(result as FeatureCollection);
        } catch (err) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong while calculating directions."
          );
        } finally {
          setLoading(false);
        }
      },
      (gpsError) => {
        if (gpsError.code === 1) {
          setError("Location permission was denied. Allow location access and try again.");
        } else if (gpsError.code === 2) {
          setError("Your current location could not be determined.");
        } else if (gpsError.code === 3) {
          setError("GPS location request timed out. Please try again.");
        } else {
          setError("Unable to access your current location.");
        }

        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 60000,
      }
    );
  }

  const routeProperties = route?.features[0]?.properties as
    | RouteProperties
    | null
    | undefined;

  const distanceKm =
    typeof routeProperties?.distance === "number"
      ? (routeProperties.distance / 1000).toFixed(1)
      : null;

  const durationMinutes =
    typeof routeProperties?.time === "number"
      ? Math.round(routeProperties.time / 60)
      : null;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white p-4">
        <label className="text-sm font-semibold text-slate-700">
          Travel mode
        </label>

        <select
          value={travelMode}
          onChange={(e) => {
            setTravelMode(e.target.value as TravelMode);
            setRoute(null);
            setOrigin(null);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        >
          <option value="drive">Driving</option>
          <option value="walk">Walking</option>
          <option value="bicycle">Cycling</option>
        </select>

        <button
          type="button"
          onClick={getDirections}
          disabled={loading}
          className="rounded-lg bg-[#087f8c] px-5 py-2 text-sm font-semibold text-white hover:bg-[#066b76] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "Finding route..." : "Get Directions"}
        </button>
      </div>

      {error && (
        <div className="bg-amber-50 px-4 py-3 text-sm text-amber-800">
          {error}
        </div>
      )}

      {route && (
        <div className="flex flex-wrap gap-5 bg-teal-50 px-4 py-3 text-sm text-teal-900">
          {distanceKm !== null && (
            <p>
              <strong>Distance:</strong> {distanceKm} km
            </p>
          )}

          {durationMinutes !== null && (
            <p>
              <strong>Estimated time:</strong> {durationMinutes} minutes
            </p>
          )}
        </div>
      )}

      <MapContainer
        center={[lat, lng]}
        zoom={14}
        scrollWheelZoom={true}
        className="h-[350px] w-full"
      >
        <TileLayer
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | © <a href="https://www.geoapify.com/">Geoapify</a>'
          url={`https://maps.geoapify.com/v1/tile/osm-carto/{z}/{x}/{y}.png?apiKey=${apiKey}`}
        />

        <CircleMarker
          center={[lat, lng]}
          radius={9}
          pathOptions={{
            color: "#ffffff",
            weight: 3,
            fillColor: "#0d9488",
            fillOpacity: 1,
          }}
        >
          <Popup>{locationLabel} — Destination</Popup>
        </CircleMarker>

        {origin && (
          <CircleMarker
            center={[origin.lat, origin.lng]}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              weight: 3,
              fillColor: "#2563eb",
              fillOpacity: 1,
            }}
          >
            <Popup>Your current location</Popup>
          </CircleMarker>
        )}

        {route && (
          <>
            <GeoJSON
              data={route}
              style={{
                color: "#2563eb",
                weight: 5,
                opacity: 0.85,
              }}
            />
            <FitRoute route={route} />
          </>
        )}
      </MapContainer>

      <div className="bg-white px-4 py-3">
        <p className="text-sm font-semibold text-slate-800">
          {locationLabel}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Approximate property location. Exact addresses may be kept private.
        </p>
      </div>
    </div>
  );
}
