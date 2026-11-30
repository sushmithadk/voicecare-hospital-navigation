import { useState } from 'react';
import {
  Accessibility,
  ArrowUpDown,
  Building2,
  MapPin,
  Navigation,
} from 'lucide-react';
import {
  HOSPITAL_NODES,
  getNodeById,
  type ComputedRoute,
  type FloorId,
  type HospitalNode,
  type LanguageCode,
} from '../data/hospitalMap.ts';
import { UI_TRANSLATIONS } from '../data/translations.ts';

interface HospitalFloorMapProps {
  language: LanguageCode;
  activeFloor: FloorId;
  onFloorChange: (floor: FloorId) => void;
  currentLocationId: string | null;
  destinationId: string | null;
  route: ComputedRoute | null;
  onSetOrigin: (nodeId: string) => void;
  onSetDestination: (nodeId: string) => void;
  largeText: boolean;
  highContrast: boolean;
}

function getNodePalette(
  node: HospitalNode,
  isOrigin: boolean,
  isDest: boolean,
  highContrast: boolean
) {
  if (isOrigin) {
    return {
      fill: highContrast ? '#064e3b' : '#0f766e',
      stroke: highContrast ? '#000000' : '#134e4a',
      text: '#ffffff',
      subtext: '#ecfdf5',
    };
  }
  if (isDest) {
    return {
      fill: '#000000',
      stroke: '#000000',
      text: '#ffffff',
      subtext: '#f1f5f9',
    };
  }
  if (highContrast) {
    return {
      fill: node.accent === 'crimson' ? '#fee2e2' : '#ffffff',
      stroke: node.accent === 'crimson' ? '#991b1b' : '#0f172a',
      text: '#000000',
      subtext: '#0f172a',
    };
  }
  switch (node.accent) {
    case 'crimson':
      return {
        fill: '#fef2f2',
        stroke: '#dc2626',
        text: '#7f1d1d',
        subtext: '#b91c1c',
      };
    case 'teal':
      return {
        fill: '#f0fdfa',
        stroke: '#0d9488',
        text: '#134e4a',
        subtext: '#0f766e',
      };
    case 'emerald':
      return {
        fill: '#ecfdf5',
        stroke: '#059669',
        text: '#064e3b',
        subtext: '#047857',
      };
    case 'indigo':
      return {
        fill: '#eef2ff',
        stroke: '#4f46e5',
        text: '#312e81',
        subtext: '#4338ca',
      };
    case 'rose':
      return {
        fill: '#fff1f2',
        stroke: '#e11d48',
        text: '#881337',
        subtext: '#be123c',
      };
    case 'amber':
      return {
        fill: '#fffbeb',
        stroke: '#d97706',
        text: '#78350f',
        subtext: '#b45309',
      };
    default:
      return {
        fill: '#f8fafc',
        stroke: '#64748b',
        text: '#0f172a',
        subtext: '#475569',
      };
  }
}

export function HospitalFloorMap({
  language,
  activeFloor,
  onFloorChange,
  currentLocationId,
  destinationId,
  route,
  onSetOrigin,
  onSetDestination,
  largeText,
  highContrast,
}: HospitalFloorMapProps) {
  const t = UI_TRANSLATIONS[language];
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const visibleNodes = HOSPITAL_NODES.filter(
    (n) => n.floor === activeFloor && n.kind !== 'corridor'
  );

  const pathPoints =
    activeFloor === 'ground'
      ? route?.groundPathPoints ?? []
      : route?.firstPathPoints ?? [];

  const polylinePoints = pathPoints.map((p) => `${p.x},${p.y}`).join(' ');

  const inspectedNode = selectedNodeId ? getNodeById(selectedNodeId) : null;
  const originNode = currentLocationId ? getNodeById(currentLocationId) : null;
  const destNode = destinationId ? getNodeById(destinationId) : null;

  const otherFloorHasRoute =
    route &&
    route.floorsInvolved.includes(activeFloor === 'ground' ? 'first' : 'ground');

  return (
    <section
      aria-label={t.mapTitle}
      className={`rounded-2xl bg-white p-4 sm:p-5 ${
        highContrast ? 'border-2 border-slate-900' : 'border border-slate-200'
      }`}
    >
      {/* Header row with floor switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-teal-700" aria-hidden="true" />
            <h2 className={`font-bold text-slate-900 ${largeText ? 'text-xl' : 'text-lg'}`}>
              {t.mapTitle}
            </h2>
          </div>
          <p className={`mt-0.5 text-xs sm:text-sm ${highContrast ? 'text-slate-900 font-medium' : 'text-slate-500'}`}>
            {t.demonstrationTag} · {t.mapHint}
          </p>
        </div>

        {/* Segmented Floor Tabs */}
        <div
          className="flex items-center gap-1 rounded-xl bg-slate-100 p-1"
          role="tablist"
          aria-label="Hospital floors"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeFloor === 'ground'}
            onClick={() => onFloorChange('ground')}
            className={`min-h-[42px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              activeFloor === 'ground'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.floorGround}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeFloor === 'first'}
            onClick={() => onFloorChange('first')}
            className={`min-h-[42px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              activeFloor === 'first'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {t.floorFirst}
          </button>
        </div>
      </div>

      {/* Multi-floor prompt if route continues on the other floor */}
      {otherFloorHasRoute && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-2.5 text-xs text-indigo-950 sm:text-sm">
          <div className="flex items-center gap-2 font-medium">
            <ArrowUpDown className="h-4 w-4 shrink-0 text-indigo-700" aria-hidden="true" />
            <span>
              {t.elevatorUsed} ·{' '}
              {activeFloor === 'ground' ? t.floorFirst : t.floorGround}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              onFloorChange(activeFloor === 'ground' ? 'first' : 'ground')
            }
            className="min-h-[36px] rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-800 whitespace-nowrap shrink-0"
          >
            {t.switchToFloor}: {activeFloor === 'ground' ? t.floorFirst : t.floorGround}
          </button>
        </div>
      )}

      {/* Interactive SVG Hospital Blueprint */}
      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
        <svg
          viewBox="0 0 900 510"
          className="h-auto w-full select-none"
          role="img"
          aria-label={`${t.mapTitle} - ${
            activeFloor === 'ground' ? t.floorGround : t.floorFirst
          }`}
        >
          {/* Background Floor Grid */}
          <defs>
            <pattern
              id="hospitalGrid"
              width="30"
              height="30"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 30 0 L 0 0 0 30"
                fill="none"
                stroke="#e2e8f0"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect width="900" height="510" fill="#f8fafc" />
          <rect width="900" height="510" fill="url(#hospitalGrid)" />

          {/* Building Outer Shell */}
          <rect
            x="24"
            y="24"
            width="852"
            height="462"
            rx="16"
            fill="#ffffff"
            stroke="#cbd5e1"
            strokeWidth="2"
          />

          {/* Wing Labels (Quiet architectural context) */}
          <text
            x="46"
            y="50"
            fontSize="11"
            fontWeight="600"
            fill="#64748b"
          >
            WEST WING
          </text>
          <text
            x="450"
            y="50"
            textAnchor="middle"
            fontSize="11"
            fontWeight="600"
            fill="#64748b"
          >
            CENTRAL ATRIUM
          </text>
          <text
            x="854"
            y="50"
            textAnchor="end"
            fontSize="11"
            fontWeight="600"
            fill="#64748b"
          >
            EAST WING
          </text>

          {/* Corridor Pathways */}
          {activeFloor === 'ground' ? (
            <g stroke="#e2e8f0" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" fill="none">
              {/* Central spine */}
              <path d="M 450 455 L 450 215" />
              {/* Main east-west corridor */}
              <path d="M 245 215 L 655 215" />
              {/* West wing links */}
              <path d="M 245 215 L 245 350 L 450 350" />
              <path d="M 245 215 L 115 265" />
              <path d="M 245 215 L 155 110" />
              <path d="M 245 350 L 115 265" />
              {/* East wing links */}
              <path d="M 655 215 L 745 110" />
              <path d="M 655 215 L 760 280 L 760 440" />
            </g>
          ) : (
            <g stroke="#e2e8f0" strokeWidth="26" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M 165 215 L 735 215" />
              <path d="M 450 215 L 450 350" />
            </g>
          )}

          {/* Corridor inner dashed center guide */}
          {activeFloor === 'ground' ? (
            <g stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 6" fill="none">
              <path d="M 450 455 L 450 215" />
              <path d="M 245 215 L 655 215" />
              <path d="M 245 215 L 245 350 L 450 350" />
              <path d="M 245 215 L 115 265" />
              <path d="M 245 215 L 155 110" />
              <path d="M 655 215 L 745 110" />
              <path d="M 655 215 L 760 280 L 760 440" />
            </g>
          ) : (
            <g stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 6" fill="none">
              <path d="M 165 215 L 735 215" />
              <path d="M 450 215 L 450 350" />
            </g>
          )}

          {/* Active Route Highlight Path */}
          {pathPoints.length >= 2 && (
            <g>
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#99f6e4"
                strokeWidth="12"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points={polylinePoints}
                fill="none"
                stroke="#0f766e"
                strokeWidth="5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="10 8"
                className="animate-route-dash"
              />
            </g>
          )}

          {/* Interactive Rooms & Landmarks */}
          {visibleNodes.map((node) => {
            const w = node.width ?? 150;
            const h = node.height ?? 60;
            const x0 = node.x - w / 2;
            const y0 = node.y - h / 2;
            const isOrigin = currentLocationId === node.id;
            const isDest = destinationId === node.id;
            const isInspected = selectedNodeId === node.id;
            const palette = getNodePalette(node, isOrigin, isDest, highContrast);
            const displayName = node.name[language];

            return (
              <g
                key={node.id}
                role="button"
                tabIndex={0}
                aria-label={`${displayName} (${node.code})`}
                onClick={() => setSelectedNodeId(node.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedNodeId(node.id);
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                {isInspected && (
                  <rect
                    x={x0 - 4}
                    y={y0 - 4}
                    width={w + 8}
                    height={h + 8}
                    rx="14"
                    fill="none"
                    stroke="#0d9488"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                  />
                )}
                <rect
                  x={x0}
                  y={y0}
                  width={w}
                  height={h}
                  rx="10"
                  fill={palette.fill}
                  stroke={palette.stroke}
                  strokeWidth={isOrigin || isDest ? 2.5 : 1.75}
                />
                {/* Room code */}
                <text
                  x={node.x}
                  y={node.y - (h > 65 ? 10 : 6)}
                  textAnchor="middle"
                  fontSize="11"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight="600"
                  fill={palette.subtext}
                >
                  {node.code}
                </text>
                {/* Node Name (compact single or 2-line wrap via tspan if long) */}
                <text
                  x={node.x}
                  y={node.y + (h > 65 ? 11 : 12)}
                  textAnchor="middle"
                  fontSize={displayName.length > 22 ? '11.5' : '13'}
                  fontWeight="700"
                  fill={palette.text}
                >
                  {displayName.length > 26
                    ? `${displayName.slice(0, 24)}…`
                    : displayName}
                </text>

                {/* Origin / Destination Pin Badge on top corner */}
                {isOrigin && (
                  <g transform={`translate(${x0 + 8}, ${y0 - 12})`}>
                    <rect
                      x="0"
                      y="0"
                      width="76"
                      height="20"
                      rx="6"
                      fill="#0f766e"
                    />
                    <text
                      x="38"
                      y="14"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      START
                    </text>
                  </g>
                )}
                {isDest && (
                  <g transform={`translate(${x0 + w - 84}, ${y0 - 12})`}>
                    <rect
                      x="0"
                      y="0"
                      width="76"
                      height="20"
                      rx="6"
                      fill="#0f172a"
                    />
                    <text
                      x="38"
                      y="14"
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="700"
                      fill="#ffffff"
                    >
                      GOAL
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Inspected Room / Landmark Quick Action Strip */}
      {inspectedNode && (
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono-tabular font-semibold text-slate-700">
                {inspectedNode.code}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {inspectedNode.floor === 'ground' ? t.floorGround : t.floorFirst}
              </span>
              <span aria-hidden="true">·</span>
              <span>{inspectedNode.hours[language]}</span>
            </div>
            <div className="mt-0.5 text-base font-bold text-slate-900">
              {inspectedNode.name[language]}
            </div>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
              {inspectedNode.shortDesc[language]}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSetOrigin(inspectedNode.id);
                setSelectedNodeId(null);
              }}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-teal-700 bg-white px-4 py-2 text-sm font-semibold text-teal-800 transition-colors hover:bg-teal-50 whitespace-nowrap shrink-0"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>{t.setAsStart}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onSetDestination(inspectedNode.id);
                setSelectedNodeId(null);
              }}
              className="flex min-h-[44px] items-center gap-1.5 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-teal-800 whitespace-nowrap shrink-0"
            >
              <Navigation className="h-4 w-4" aria-hidden="true" />
              <span>{t.navigateHere}</span>
            </button>
          </div>
        </div>
      )}

      {/* Map Legend */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-600">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-teal-700" aria-hidden="true" />
            <span>
              {t.startMarker}
              {originNode ? `: ${originNode.name[language]}` : ''}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-xs bg-slate-900" aria-hidden="true" />
            <span>
              {t.destMarker}
              {destNode ? `: ${destNode.name[language]}` : ''}
            </span>
          </span>
        </div>
        <div className="inline-flex items-center gap-1.5 text-slate-600">
          <Accessibility className="h-4 w-4 text-teal-700" aria-hidden="true" />
          <span>{t.wheelchairBadge}</span>
        </div>
      </div>
    </section>
  );
}
