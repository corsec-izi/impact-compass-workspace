import { useLayoutEffect, useRef, useState } from "react";
import indonesia from "@svg-maps/indonesia";
import { useCopy } from "@/lib/ui-copy";

/** Database province names that differ from the names used by the map data. */
const mapAliases: Record<string, string> = {
  "dki jakarta": "jakarta raya",
  "daerah istimewa yogyakarta": "yogyakarta",
  "di yogyakarta": "yogyakarta",
  "kepulauan bangka belitung": "bangka belitung",
  // Provinces formed after the map was drawn share the shape of their former province.
  "papua tengah": "papua",
  "papua pegunungan": "papua",
  "papua selatan": "papua",
  "papua barat daya": "papua barat",
};

export function mapProvinceId(name: string) {
  const normalized = name.trim().toLowerCase();
  const target = mapAliases[normalized] ?? normalized;
  return indonesia.locations.find((location) => location.name.toLowerCase() === target)?.id ?? null;
}

export function ProvinceMap({
  provinces,
  selected,
  onSelect,
}: {
  provinces: string[];
  selected: string | null;
  onSelect: (province: string | null) => void;
}) {
  const { c } = useCopy();
  const svg = useRef<SVGSVGElement>(null);
  const [markers, setMarkers] = useState<Array<{ name: string; x: number; y: number }>>([]);
  const nameById = new Map(
    provinces.flatMap((name) => {
      const id = mapProvinceId(name);
      return id ? [[id, name] as const] : [];
    }),
  );
  const key = provinces.join("|");

  useLayoutEffect(() => {
    const next = key.split("|").flatMap((name) => {
      const id = mapProvinceId(name);
      const path = id
        ? svg.current?.querySelector<SVGPathElement>(`[data-province="${id}"]`)
        : null;
      if (!path || typeof path.getBBox !== "function") return [];
      const box = path.getBBox();
      return [{ name, x: box.x + box.width / 2, y: box.y + box.height / 2 }];
    });
    setMarkers(next);
  }, [key]);

  return (
    <figure className="min-w-0">
      <svg
        ref={svg}
        viewBox={indonesia.viewBox}
        className="h-auto w-full"
        role="group"
        aria-label={c("mapLabel")}
      >
        {indonesia.locations.map((location) => {
          const province = nameById.get(location.id);
          if (!province) {
            return (
              <path
                key={location.id}
                d={location.path}
                className="fill-map-empty stroke-card"
                strokeWidth="0.8"
              />
            );
          }
          const active = selected === province;
          const toggle = () => onSelect(active ? null : province);
          return (
            <path
              key={location.id}
              d={location.path}
              data-province={location.id}
              role="button"
              tabIndex={0}
              aria-label={province}
              aria-pressed={active}
              onClick={toggle}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  toggle();
                }
              }}
              className={`cursor-pointer outline-none transition-colors hover:fill-secondary focus-visible:fill-secondary ${active ? "fill-secondary" : "fill-primary"} stroke-card`}
              strokeWidth="0.8"
            >
              <title>{province}</title>
            </path>
          );
        })}
        {markers.map((marker) => (
          <circle
            key={marker.name}
            cx={marker.x}
            cy={marker.y}
            r={selected === marker.name ? 6 : 4.5}
            className="pointer-events-none fill-card stroke-primary"
            strokeWidth="2.5"
          />
        ))}
      </svg>
      <figcaption className="mt-1 text-right text-[10px] text-muted-foreground">
        {c("mapCredit")}
      </figcaption>
    </figure>
  );
}
