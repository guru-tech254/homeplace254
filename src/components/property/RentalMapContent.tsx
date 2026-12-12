
"use client";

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

type RentalProperty = {
  id: number;
  title: string;
  location: string;
  county: string;
  type: string;
  bedrooms: number;
  bathrooms: number;
  price: number;
  image: string;
  featured: boolean;
  coordinates: {
    lat: number;
    lng: number;
  };
};

type Props = {
  properties: RentalProperty[];
};

type TravelMode = "drive" | "walk" | "bicycle";

type RouteProperties = {
  distance?: number;
  time?: number;
};

function FitProperties({ properties }: Props) {
  const map = useMap();

  useEffect(() => {
    if (properties.length === 0) return;

    const bounds = L.latLngBounds(
      properties.map((property) =>
        L.latLng(
          property.coordinates.lat,
          property.coordinates.lng
        )
      )
    );

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [35, 35], maxZoom: 12 });
    }
  }, [properties, map]);

  return null;
}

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

export default function RentalMapContent({ properties }: Props) {
  const [selectedProperty, setSelectedProperty] =
    useState<RentalProperty | null>(null);

  const [travelMode, setTravelMode] = useState<TravelMode>("drive");
  const [route, setRoute] = useState<FeatureCollection | null>(null);
  const [origin, setOrigin] = useState<{ lat: number; lng: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const apiKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY;

  function selectProperty(property: RentalProperty) {
    setSelectedProperty(property);
    setRoute(null);
    setOrigin(null);
    setError("");
  }

  async function getDirections() {
    if (!selectedProperty || !apiKey) return;

    setLoading(true);
    setError("");
    setRoute(null);
    setOrigin(null);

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
            waypoints:
              `${userLocation.lat},${userLocation.lng}|` +
              `${selectedProperty.coordinates.lat},${selectedProperty.coordinates.lng}`,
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
          setError(
            "Location permission was denied. Allow location access and try again."
          );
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

  if (!apiKey) {
    return (
      <div className="p-8 text-center text-amber-800">
        Geoapify API key is not configured. Check your .env.local file.
      </div>
    );
  }

  return (
    <div>
      <MapContainer
        center={[-0.8, 37.5]}
        zoom={6}
        scrollWheelZoom={true}
        className="h-[500px] w-full"
      >
        <TileLayer
          attribution='© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | © <a href="https://www.geoapify.com/">Geoapify</a>'
          url={`https://maps.geoapify.com/v1/tile/osm-carto/{z}/{x}/{y}.png?apiKey=${apiKey}`}
        />

        <FitProperties properties={properties} />

        {properties.map((property) => (
          <CircleMarker
            key={property.id}
            center={[
              property.coordinates.lat,
              property.coordinates.lng,
            ]}
            radius={9}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor:
                selectedProperty?.id === property.id
                  ? "#d97706"
                  : "#087f8c",
              fillOpacity: 1,
            }}
            eventHandlers={{
              click: () => selectProperty(property),
            }}
          >
            <Popup>
              <div className="min-w-[170px]">
                <p className="font-bold text-slate-900">
                  {property.title}
                </p>

                <p className="mt-1 text-sm text-slate-600">
                  {property.location}, {property.county}
                </p>

                <p className="mt-2 font-bold text-teal-700">
                  KSh {property.price.toLocaleString()} / month
                </p>

                <button
                  type="button"
                  onClick={() => selectProperty(property)}
                  className="mt-2 text-sm font-semibold text-teal-700 underline"
                >
                  Select property
                </button>
              </div>
            </Popup>
          </CircleMarker>
        ))}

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

      {selectedProperty && (
        <div className="border-t border-slate-200 p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#087f8c]">
            SELECTED PROPERTY
          </p>

          <div className="mt-2">
            <h3 className="font-bold text-[#102d43]">
              {selectedProperty.title}
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              {selectedProperty.location}, {selectedProperty.county}
            </p>

            <p className="mt-2 font-bold text-[#087f8c]">
              KSh {selectedProperty.price.toLocaleString()} / month
            </p>

            <a
              href={`/rent/${selectedProperty.id}`}
              className="mt-4 inline-block rounded-lg bg-[#087f8c] px-5 py-3 text-sm font-bold text-white hover:bg-[#066b76]"
            >
              View Property
            </a>
          </div>

          <div className="mt-5 border-t border-slate-100 pt-5">
            <h4 className="font-bold text-[#102d43]">
              Get directions to this property
            </h4>

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label
                htmlFor="rental-travel-mode"
                className="text-sm font-semibold text-slate-700"
              >
                Travel mode
              </label>

              <select
                id="rental-travel-mode"
                value={travelMode}
                onChange={(event) => {
                  setTravelMode(event.target.value as TravelMode);
                  setRoute(null);
                  setOrigin(null);
                  setError("");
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
                className="rounded-lg bg-[#087f8c] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#066b76] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Finding route..." : "Get Directions"}
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
                {error}
              </div>
            )}

            {route && (
              <div className="mt-4 flex flex-wrap gap-6 rounded-lg bg-teal-50 px-4 py-3 text-sm text-teal-900">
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
          </div>
        </div>
      )}
    </div>
  );
}
