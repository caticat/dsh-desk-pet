// All controls are scoped to this plugin. The host supplies the foreground and surfaces.
export const settingsCSS = `
.dpet-settings {
  --ink:var(--dsw-alias-label-primary,inherit);
  --muted:var(--dsw-alias-label-secondary,GrayText);
  --surface:var(--dsw-alias-bg-layer-1,Canvas);
  --rule:color-mix(in srgb,currentColor 13%,transparent);
  --soft:color-mix(in srgb,currentColor 5%,transparent);
  --blue:#4664df;
  --accent:color-mix(in srgb,#5272ff 78%,currentColor);
  --tint:color-mix(in srgb,#6484ff 10%,transparent);
  color:var(--ink); font:inherit; font-size:14px; line-height:1.5;
  width:100%; max-width:680px; container-type:inline-size; padding:2px 2px 24px;
  display:grid; grid-template-columns:minmax(0,1fr); gap:18px;
}
.dpet-settings .dp-maker {padding:12px;border:1px solid var(--rule);border-radius:12px;font-size:13px}
.dpet-settings .dp-thresholds summary,.dpet-settings .dp-maker summary {cursor:pointer;color:var(--accent);font-weight:600}
.dpet-settings .dp-maker-meta,.dpet-settings .dp-maker-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.dpet-settings .dp-maker-meta :is(select,input,textarea) {display:block;width:100%;margin-top:4px;padding:6px;color:inherit;background:var(--surface);border:1px solid var(--rule);border-radius:6px}
.dpet-settings .dp-maker-grid {grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px}
.dpet-settings .dp-maker-grid>div {position:relative}
.dpet-settings .dp-maker-grid button:first-child {width:100%;flex-direction:column;padding:6px 2px}
.dpet-settings .dp-maker-grid button:last-child {position:absolute;right:2px;top:2px;padding:0;width:23px;min-height:23px;background:var(--surface)}
.dpet-settings .dp-unsaved {position:sticky;top:0;z-index:2;padding:9px 12px;background:var(--surface);border:1px solid #e9ae50;border-radius:10px;font-size:13px}
.dpet-settings .dp-settings-body {display:grid;gap:18px;grid-template-columns:minmax(0,1fr)}
.dpet-settings .dp-lines {margin-top:10px;font-size:13px}
.dpet-settings .dp-lines summary {cursor:pointer;color:var(--accent);font-weight:500}
.dpet-settings .dp-lines .dp-head {margin-top:12px}
.dpet-settings .dp-line {display:grid;grid-template-columns:minmax(54px,20%) 1fr auto;gap:6px;align-items:center;margin:6px 0}
.dpet-settings .dp-line :is(input,textarea),.dpet-settings .dp-lines select {min-width:0;padding:6px 8px;border-radius:7px;color:inherit;background:var(--surface);border:1px solid var(--rule);font:inherit}
.dpet-settings .dp-line textarea {resize:vertical;line-height:1.4}
.dpet-settings .dp-line textarea::placeholder {color:var(--muted);opacity:1}
.dpet-settings .dp-line button {padding:3px 7px}
.dpet-settings .dp-line label {font-size:12px;overflow-wrap:anywhere}
.dpet-settings .dp-example {display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;background:var(--soft);border-radius:10px;padding:10px;margin:6px 0}
.dpet-settings,.dpet-settings * {box-sizing:border-box}
.dpet-settings :is(button,input,select,a):focus-visible {outline:2px solid var(--accent);outline-offset:2px}
.dpet-settings button,.dpet-settings a[download] {
  font:inherit; font-size:12px; font-weight:500; color:inherit; text-decoration:none;
  display:inline-flex; justify-content:center; align-items:center; gap:6px; min-height:30px;
  padding:4px 11px; background:transparent; border:1px solid var(--rule); border-radius:8px;
  cursor:pointer; transition:background .15s,border-color .15s; overflow-wrap:anywhere;
}
.dpet-settings button:disabled {opacity:.55;cursor:wait}
.dpet-settings button:enabled:hover,.dpet-settings a[download]:hover {background:var(--soft);border-color:var(--muted)}
.dpet-settings .dp-choice {position:relative;min-width:0;display:flex}
.dpet-settings .dp-choice .dp-card {width:100%}
.dpet-settings button.dp-trash {position:absolute;top:5px;left:5px;width:27px;min-height:27px;padding:0;
  color:#db414b;background:var(--surface);border-color:color-mix(in srgb,#db414b 25%,transparent)}
.dpet-settings button.dp-trash:enabled:hover,.dpet-settings button[data-action="confirm-remove"] {background:#c62938;color:white;border-color:transparent}
.dpet-settings button[data-action="confirm-remove"]:enabled:hover {background:#a51e2b}
.dpet-settings .dp-confirm {font-size:12px;justify-content:center;gap:6px;overflow-wrap:anywhere;border-color:#df6871}
.dpet-settings .dp-confirm button {width:90%;padding-inline:4px}
.dpet-settings button[data-action="download-skin"] {background:var(--blue);color:white;border-color:transparent}
.dpet-settings button[data-action="download-skin"]:hover {background:#3653c3}
.dpet-settings .dp-heading {display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;margin:0;line-height:24px}
.dpet-settings .dp-heading svg {color:var(--accent);flex:none}
.dpet-settings .dp-head {display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}
.dpet-settings .dp-group {display:grid;gap:9px;min-width:0;grid-template-columns:minmax(0,1fr)}
.dpet-settings .dp-panel {border:1px solid var(--rule);border-radius:13px;min-width:0;padding:0 15px}
.dpet-settings .dp-item {padding:10px 0;min-width:0}
.dpet-settings .dp-item + .dp-item {border-top:1px solid var(--rule)}
.dpet-settings .dp-toggle {display:flex;align-items:center;justify-content:space-between;gap:18px;cursor:pointer}
.dpet-settings .dp-caption {display:block;font-weight:500;line-height:20px}
.dpet-settings .dp-note {display:block;color:var(--muted);font-size:12px;line-height:1.55;margin-top:3px;overflow-wrap:anywhere;text-wrap:pretty}
.dpet-settings .dp-actions {display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:9px;font-size:12px}
.dpet-settings input[role="switch"] {
  appearance:none; display:block; box-sizing:border-box; margin:0; padding:3px; width:38px; height:22px; flex:0 0 38px;
  border:none; border-radius:20px; background:color-mix(in srgb,currentColor 28%,transparent);
  color:inherit; cursor:pointer; transition:background .18s; box-shadow:none;
}
.dpet-settings input[role="switch"]::before {
  content:""; display:block; width:16px; height:16px; border-radius:50%; background:white;
  box-shadow:0 1px 3px #0003; transition:transform .18s ease;
}
.dpet-settings input[role="switch"]:checked {background:var(--blue)}
.dpet-settings input[role="switch"]:checked::before {transform:translateX(16px)}
.dpet-settings .dp-toggle:hover input {box-shadow:0 0 0 4px var(--tint)}
.dpet-settings .dp-tabs {display:flex;gap:3px;background:var(--soft);padding:3px;border-radius:10px;flex-wrap:wrap}
.dpet-settings .dp-tabs button {flex:auto;border:none;color:var(--muted);min-height:29px;padding:4px 9px;border-radius:7px}
.dpet-settings .dp-tabs button[aria-pressed="true"] {color:var(--accent);background:var(--surface);font-weight:600;box-shadow:0 1px 4px #101c3c1a}
.dpet-settings .dp-cards {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(111px,100%),1fr));gap:10px}
.dpet-settings .dp-card {position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  gap:4px;min-width:0;border:1px solid var(--rule);border-radius:12px;padding:10px 5px 9px;text-align:center}
.dpet-settings .dp-card[data-skin-active="true"] {border-color:var(--blue);box-shadow:inset 0 0 0 .5px var(--blue);background:var(--tint)}
.dpet-settings .dp-card[data-skin-active="true"]::after {content:"✓";position:absolute;top:7px;right:7px;border-radius:50%;color:white;background:var(--blue);font:600 12px/17px system-ui;width:17px}
.dpet-settings .dp-card[data-skin-active="true"] .dp-status {color:var(--accent);font-weight:600}
.dpet-settings .dp-status {color:var(--muted);font-size:11px}
.dpet-settings .dp-size {display:flex;align-items:center;gap:16px}
.dpet-settings input[type=range] {flex:1;min-width:50px;accent-color:var(--blue);margin:0;cursor:pointer}
.dpet-settings output {min-width:62px;padding:3px 8px;text-align:center;border-radius:7px;background:var(--tint);color:var(--accent);font-size:13px;font-weight:600;font-variant-numeric:tabular-nums}
.dpet-settings .dp-fields {display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:10px 0}
.dpet-settings .dp-field {display:flex;align-items:center;gap:4px;font-size:12px;padding:6px 9px;border:1px solid var(--rule);border-radius:8px;color:var(--muted)}
.dpet-settings .dp-field:focus-within {border-color:var(--accent)}
.dpet-settings .dp-field input {width:38px;flex:1;min-width:0;padding:0;border:none;background:transparent;color:var(--ink);font:inherit;font-size:13px;text-align:right}
.dpet-settings .dp-meter {display:flex;gap:2px;height:5px;margin:12px 0 6px;border-radius:4px;overflow:hidden}
.dpet-settings .dp-meter span {border-radius:2px}
.dpet-settings .dp-submit {display:grid;gap:12px;border:1px solid var(--rule);border-radius:12px;min-width:0;padding:14px;margin:10px 0}
.dpet-settings .dp-submit legend {color:var(--accent);font-weight:600}
.dpet-settings .dp-source,.dpet-settings .dp-consent {display:flex;align-items:center;gap:9px;font-size:12px}
.dpet-settings .dp-detail select,.dpet-settings .dp-community :is(input,select) {background:var(--surface);color:inherit;font:inherit;font-size:12px;min-width:0;max-width:100%;border:1px solid var(--rule);border-radius:8px;padding:6px}
.dpet-settings .dp-link,.dpet-settings .dp-tags {font-size:12px;color:var(--accent);overflow-wrap:anywhere}
.dpet-settings button.dp-fav {position:absolute;right:4px;top:4px;background:var(--surface);padding:3px 7px;font-size:16px}
.dpet-settings button.dp-fav[aria-pressed=true] {color:var(--accent);background:var(--tint)}
.dpet-settings [data-catalog-skin] {padding-inline:10px;overflow-wrap:anywhere}
.dpet-settings .dp-cards:has([data-catalog-skin]) {grid-template-columns:repeat(auto-fill,minmax(min(155px,100%),1fr))}
.dpet-settings summary {cursor:pointer}
.dpet-settings [hidden] {display:none!important}
.dpet-settings textarea {font:inherit;resize:vertical;max-width:100%;min-width:0}
.dpet-settings input[type=file] {max-width:100%;font:inherit}
.dpet-settings .dp-detail {display:grid;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;gap:10px;min-width:0;padding:14px;border:1px solid var(--rule);border-radius:12px;font-size:13px}
.dpet-settings .dp-detail>.dp-lines {margin:0}
.dpet-settings .dp-detail>.dp-actions {margin:0}
.dpet-settings .dp-bindings {margin:14px 0}
.dpet-settings .dp-store-info {font-size:12px;overflow-wrap:anywhere}
.dpet-settings .dp-store-info a {display:block;margin:5px 0}
.dpet-settings .dp-submit {overflow-wrap:anywhere;font-size:13px}
.dpet-settings .dp-submit .dp-actions {margin-bottom:10px}
.dpet-settings .dp-submit .dp-consent {margin:10px 0}
@container (max-width:410px){
  .dpet-settings .dp-submit .dp-maker-meta {grid-template-columns:minmax(0,1fr)}
}
@container (max-width:410px){
  .dpet-settings .dp-maker-grid {grid-template-columns:repeat(2,minmax(0,1fr))}
}
@container (max-width:473px) {
  .dpet-settings .dp-cards {grid-template-columns:repeat(2,minmax(0,1fr))}
  .dpet-settings .dp-panel {padding:0 11px}
  .dpet-settings .dp-fields {gap:5px}
  .dpet-settings .dp-field {flex-wrap:wrap;padding:6px;gap:2px}
  .dpet-settings .dp-field span {width:100%}
  .dpet-settings .dp-field input {text-align:left}
  .dpet-settings .dp-tabs button {padding:4px 6px}
}
@container (max-width:380px) {
  .dpet-settings .dp-tabs button {flex:1 1 28%}
}
@media (prefers-reduced-motion:reduce) {.dpet-settings *,.dpet-settings *::before{transition:none!important}}
@media (forced-colors:active) {.dpet-settings input[role="switch"]{appearance:auto;padding:0}.dpet-settings input[role="switch"]::before{display:none}}
`
