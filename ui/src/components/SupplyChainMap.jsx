import { useState } from "react";
import { geoNaturalEarth1, geoPath } from "d3-geo";
import { feature } from "topojson-client";
import world from "world-atlas/countries-110m.json";

const WIDTH = 1000;
const HEIGHT = 630;

const countries = feature(world, world.objects.countries);
const projection = geoNaturalEarth1().fitExtent(
  [
    [8, 8],
    [WIDTH - 8, HEIGHT - 8],
  ],
  {
    type: "MultiPoint",
    coordinates: [
      [-168, 72],
      [178, 72],
      [-168, -55],
      [178, -55],
    ],
  },
);
const path = geoPath(projection);
const sphere = path({ type: "Sphere" });
const land = countries.features.map((shape) => path(shape)).filter(Boolean);

const statusLabel = {
  delayed: "Delayed",
  at_risk: "At risk",
  on_track: "On track",
};

const statusColor = {
  delayed: "#e11d48",
  at_risk: "#d97706",
  on_track: "#059669",
};

const legend = [
  { status: "on_track", label: "On track" },
  { status: "at_risk", label: "At risk" },
  { status: "delayed", label: "Delayed" },
];

export default function SupplyChainMap({ shipments }) {
  const [tip, setTip] = useState(null);

  return (
    <div
      className="relative mt-4 h-[36rem] overflow-hidden rounded-tremor-default bg-slate-50"
      onMouseLeave={() => setTip(null)}
    >
      {shipments.length === 0 ? (
        <div className="flex h-full items-center justify-center">
          <p className="text-sm text-slate-500">No open shipments in this window.</p>
        </div>
      ) : (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-full w-full"
          role="img"
          aria-label="World map of open shipments"
        >
          <path d={sphere} fill="#f8fafc" />
          {land.map((d, index) => (
            <path key={index} d={d} fill="#e2e8f0" stroke="#ffffff" strokeWidth="0.6" />
          ))}
          {shipments.map((shipment) => {
            const point = projection([shipment.lon, shipment.lat]);
            if (!point) return null;
            return (
              <circle
                key={shipment.shipment_key}
                cx={point[0]}
                cy={point[1]}
                r="9"
                fill={statusColor[shipment.delay_status]}
                stroke="#ffffff"
                strokeWidth="1.5"
                onMouseLeave={() => setTip(null)}
                onMouseEnter={(event) => {
                  const bounds = event.currentTarget.ownerSVGElement.getBoundingClientRect();
                  const svgPoint = event.currentTarget.ownerSVGElement.createSVGPoint();
                  svgPoint.x = point[0];
                  svgPoint.y = point[1];
                  const screen = svgPoint.matrixTransform(
                    event.currentTarget.ownerSVGElement.getScreenCTM(),
                  );
                  setTip({
                    x: screen.x - bounds.left,
                    y: screen.y - bounds.top,
                    shipment,
                  });
                }}
              >
                <title>
                  {shipment.shipment_code}, {shipment.supplier_name} to {shipment.facility_name},{" "}
                  {statusLabel[shipment.delay_status]}
                </title>
              </circle>
            );
          })}
        </svg>
      )}
      {tip ? (
        <div
          className="pointer-events-none absolute z-10 max-w-xs rounded-md border border-slate-200 bg-white px-2 py-1.5 text-xs shadow-sm"
          style={{
            left: tip.x,
            top: tip.y,
            transform: "translate(-50%, calc(-100% - 10px))",
          }}
        >
          <p className="font-medium text-slate-900">{tip.shipment.shipment_code}</p>
          <p className="text-slate-600">
            {tip.shipment.supplier_name} to {tip.shipment.facility_name}
          </p>
          <p className="text-slate-500">{statusLabel[tip.shipment.delay_status]}</p>
        </div>
      ) : null}
      <div className="absolute bottom-2 left-3 flex gap-3 rounded-md bg-white/90 px-2 py-1 text-xs text-slate-600">
        {legend.map((item) => (
          <span key={item.status} className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: statusColor[item.status] }}
            />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}
