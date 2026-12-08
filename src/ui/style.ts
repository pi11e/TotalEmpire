const STYLES = `
* { box-sizing: border-box; }
body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #111827; color: #e5e7eb; }
.layout { display: flex; height: 100vh; }
.map-host { flex: 1; min-width: 0; position: relative; overflow: hidden; }
.side-host { width: 360px; overflow-y: auto; padding: 16px; background: #1f2937; border-left: 1px solid #374151; }
.map { width: 100%; height: 100%; display: block; background: #0b1b2b; cursor: grab; touch-action: none; }
.map.dragging { cursor: grabbing; }
.ocean { fill: #0b1b2b; }
.graticule { stroke: #16324f; stroke-width: 1; }
.ocean-frame { fill: none; stroke: #1e3a5f; stroke-width: 2; }
.edge { stroke: #64748b; stroke-width: 2; opacity: 0.75; fill: none; }
.edge.sea { stroke-dasharray: 9 7; opacity: 0.55; }
.move-arrow { stroke: #93c5fd; stroke-width: 3; fill: none; opacity: 0.95; pointer-events: none; }
.move-arrow.attack { stroke: #fbbf24; stroke-width: 4; }
.region { cursor: pointer; }
.region polygon { stroke: #0b1b2b; stroke-width: 2; transition: filter 120ms ease; }
.region:hover polygon { filter: brightness(1.25); stroke: #e2e8f0; stroke-width: 3; }
.region.selected polygon { stroke: #fbbf24; stroke-width: 4; filter: brightness(1.15); }
.region-name {
  fill: #ffffff; font-size: 16px; font-weight: 700; text-anchor: middle;
  pointer-events: none; paint-order: stroke; stroke: #0b1b2b; stroke-width: 4px; stroke-linejoin: round;
}
.region-detail {
  fill: #dbeafe; font-size: 12px; font-weight: 500; text-anchor: middle;
  pointer-events: none; paint-order: stroke; stroke: #0b1b2b; stroke-width: 3px; stroke-linejoin: round;
}
.owner-dot { stroke: #0b1b2b; stroke-width: 2; pointer-events: none; }
.hud { position: absolute; top: 12px; left: 12px; right: 12px; z-index: 2; pointer-events: none; }
.hud-row { display: flex; gap: 10px; flex-wrap: wrap; }
.hud-card {
  display: flex; flex-direction: column; min-width: 176px;
  background: rgba(15, 23, 42, 0.92); border: 1px solid #334155; border-radius: 10px;
  padding: 8px 14px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
}
.hud-label { font-size: 10px; letter-spacing: 0.14em; color: #94a3b8; }
.hud-value { font-size: 28px; font-weight: 800; line-height: 1.15; color: #f8fafc; }
.hud-value.compact { font-size: 17px; padding-top: 6px; }
.hud-sub { font-size: 11px; color: #94a3b8; }
.hud-card.debt .hud-value { color: #f87171; }
.legend {
  position: absolute; top: 112px; left: 0; display: flex; flex-direction: column; gap: 4px;
  background: rgba(15, 23, 42, 0.88); border: 1px solid #334155; border-radius: 10px;
  padding: 10px 12px; font-size: 12px; box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
}
.legend-item { display: flex; align-items: center; gap: 8px; }
.legend-item strong { margin-left: auto; color: #f8fafc; }
.legend-note { display: flex; align-items: center; gap: 6px; margin-top: 6px; padding-top: 6px; border-top: 1px solid #334155; color: #94a3b8; }
.line-solid { display: inline-block; width: 22px; border-top: 2px solid #64748b; }
.line-dashed { display: inline-block; width: 22px; border-top: 2px dashed #64748b; }
.swatch { width: 12px; height: 12px; border-radius: 3px; display: inline-block; border: 1px solid rgba(255, 255, 255, 0.35); }
h1 { font-size: 20px; margin: 0 0 12px; }
h2 { font-size: 14px; text-transform: uppercase; letter-spacing: 0.08em; color: #9ca3af; margin: 18px 0 8px; }
.row { display: flex; justify-content: space-between; align-items: center; gap: 8px; padding: 3px 0; }
.panel { background: #111827; border: 1px solid #374151; border-radius: 8px; padding: 10px; margin-bottom: 10px; }
button { background: #2563eb; color: white; border: 0; border-radius: 6px; padding: 6px 10px; margin: 2px 2px 2px 0; cursor: pointer; }
button:disabled { background: #374151; color: #6b7280; cursor: not-allowed; }
button.secondary { background: #4b5563; }
button.danger { background: #7f1d1d; }
button.danger:hover { background: #991b1b; }
select { background: #0f172a; color: #e5e7eb; border: 1px solid #475569; border-radius: 6px; padding: 5px; margin: 2px 2px 2px 0; }
.move-count { width: 70px; background: #0f172a; color: #e5e7eb; border: 1px solid #475569; border-radius: 4px; padding: 3px; }
.log { font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.5; max-height: 240px; overflow-y: auto; }
.log div { border-bottom: 1px solid #1f2937; padding: 2px 0; }
.message { color: #fbbf24; font-size: 13px; min-height: 18px; }
.status { color: #fca5a5; font-weight: 700; }
.battle-report { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.65); display: flex; align-items: center; justify-content: center; z-index: 10; }
.battle-report.hidden { display: none; }
.battle-dialog { width: min(640px, 92vw); max-height: 80vh; overflow-y: auto; background: #111827; border: 1px solid #475569; border-radius: 12px; padding: 20px; box-shadow: 0 24px 64px rgba(0, 0, 0, 0.55); }
.battle-dialog h2 { margin-top: 0; font-size: 20px; color: #f8fafc; }
.battle-hint { color: #94a3b8; font-size: 12px; margin-bottom: 14px; }
.battle-entry { border-bottom: 1px solid #334155; padding-bottom: 12px; margin-bottom: 12px; font-size: 13px; }
.battle-entry h3 { font-size: 15px; margin: 0 0 8px; color: #fbbf24; }
`

export function injectStyles(): void {
  const style = document.createElement('style')
  style.textContent = STYLES
  document.head.appendChild(style)
}
