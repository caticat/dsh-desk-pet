// All controls are scoped to this plugin. The host supplies the foreground and surfaces.
export const settingsCSS = `
.dpet-settings .dp-drafts{display:grid;grid-template-columns:repeat(auto-fit,minmax(106px,1fr));gap:6px;margin-block:10px}
.dpet-settings .dp-drafts button{display:grid;justify-items:center;white-space:normal;overflow-wrap:anywhere;min-width:0;height:auto;gap:3px}
.dpet-settings .dp-drafts button[aria-current]{background:var(--tint);opacity:1}
.dpet-settings .dp-batch{border:1px dashed var(--accent);border-radius:10px;padding:10px;margin-block:10px}
.dpet-settings .dp-batch p{margin:5px 0 0}
.dpet-settings .dp-quick-preview{justify-self:center}
.dpet-settings [data-action=quick-install]:enabled{background:var(--blue);color:white}
.dpet-settings .dp-start .dp-note{flex:1 1 160px}
.dpet-settings .dp-start [data-action=start-making]{color:var(--accent);border-color:var(--accent);font-weight:600}
.dpet-settings .dp-single{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dpet-settings .dp-single>span:last-child{flex:1 1 145px}
.dpet-settings .dp-create .dp-modes{display:grid;grid-template-columns:1fr 1fr;background:var(--soft);padding:4px;border-radius:10px;gap:4px}
.dpet-settings .dp-create .dp-modes button{border-color:transparent}
.dpet-settings .dp-create .dp-modes [aria-pressed=true]{background:var(--surface);color:var(--accent);border-color:var(--rule);font-weight:600}
.dpet-settings .dp-quick .dp-note{margin:0}
.dpet-settings .dp-quick [data-action=quick-image]{width:100%;border:1px dashed var(--accent);color:var(--accent);min-height:42px}
.dpet-settings [hidden]{display:none!important}
.dpet-settings .dp-quick{display:grid;gap:12px;padding:14px;border:1px solid var(--dsw-alias-border-l1);border-radius:12px}
.dpet-settings .dp-quick label{display:grid;gap:6px}
.dpet-settings .dp-quick[data-dragging=true]{border-color:#6487ed;background:var(--dsw-alias-bg-layer-2)}
.dpet-settings .dp-quick input[type=text]{padding:8px;border:1px solid var(--dsw-alias-border-l1);border-radius:8px;background:var(--dsw-alias-bg-layer-2);color:inherit}
.dpet-settings .dp-quick-preview{width:144px;height:144px;object-fit:contain;border-radius:10px;background:var(--dsw-alias-bg-layer-2)}
.dpet-settings {
  --ink:var(--dsw-alias-label-primary,inherit);
  --muted:var(--dsw-alias-label-secondary,GrayText);
  --surface:var(--dsw-alias-bg-layer-1,Canvas);
  --rule:color-mix(in srgb,currentColor 13%,transparent);
  --soft:color-mix(in srgb,currentColor 5%,transparent);
  --blue:#405bce;
  --accent:color-mix(in srgb,#5272ff 65%,currentColor);
  --tint:color-mix(in srgb,#6484ff 10%,transparent);
  color:var(--ink); font:inherit; font-size:14px; line-height:1.5;
  width:100%; max-width:680px; container-type:inline-size; padding:2px 2px 24px;
  display:grid; grid-template-columns:minmax(0,1fr); gap:18px;
}
.dpet-settings .dp-maker {min-width:0;overflow-wrap:anywhere}
.dpet-settings .dp-maker :is(input,select,textarea) {max-width:100%;min-width:0}
.dpet-settings .dp-maker .dp-maker-meta label {min-width:0}
.dpet-settings .dp-effective,.dpet-settings [data-action=maker-review] {display:grid;gap:3px;padding:9px 12px;border-radius:9px;background:var(--soft);overflow-wrap:anywhere}
.dpet-settings [data-action=maker-review] p {margin:3px 0}
.dpet-settings .dp-maker summary {overflow-wrap:anywhere}
.dpet-settings .dp-reactions {padding-block:8px}
.dpet-settings .dp-reactions .dp-actions {gap:6px;margin-block:10px}
.dpet-settings .dp-reactions .dp-actions label {display:inline-flex;align-items:center;gap:5px;min-width:0;max-width:100%}
.dpet-settings .dp-reactions input[type=checkbox] {accent-color:var(--blue)}
.dpet-settings .dp-reactions .dp-actions>span {font-weight:600;min-width:42px}
.dpet-settings button[data-reaction][aria-pressed=true] {background:var(--tint);color:var(--accent);border-color:var(--accent)}
.dpet-settings .dp-maker h4 {margin:18px 0 9px;padding-top:12px;border-top:1px solid var(--rule);font-size:13px;color:var(--accent)}
.dpet-settings .dp-maker .dp-community select {max-width:100%;min-width:0}
.dpet-settings .dp-compact .dp-card img,.dpet-settings .dp-compact .dp-card>svg {height:50px!important;max-width:100%}
.dpet-settings .dp-compact .dp-card {padding-block:6px}
.dpet-settings .dp-search input[type=search] {background:var(--surface);color:inherit;border:1px solid var(--rule);border-radius:8px;min-width:0;padding:6px 9px;flex:1 1 140px}
.dpet-settings .dp-search select {font:inherit;font-size:12px;background:var(--surface);color:inherit;border:1px solid var(--rule);border-radius:8px}
.dpet-settings .dp-search [aria-pressed=true] {background:var(--tint);color:var(--accent);border-color:var(--accent)}
.dpet-settings .dp-maker {padding:12px;border:1px solid var(--rule);border-radius:12px;font-size:13px}
.dpet-settings .dp-thresholds summary,.dpet-settings .dp-maker summary {cursor:pointer;color:var(--accent);font-weight:600}
.dpet-settings .dp-maker-meta,.dpet-settings .dp-maker-grid {display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.dpet-settings .dp-maker-meta :is(select,input,textarea) {display:block;width:100%;margin-top:4px;padding:6px;color:inherit;background:var(--surface);border:1px solid var(--rule);border-radius:6px}
.dpet-settings .dp-maker-grid {grid-template-columns:repeat(4,minmax(0,1fr));margin-top:12px}
.dpet-settings .dp-maker-grid>div {position:relative}
.dpet-settings .dp-maker-grid button:first-child {width:100%;flex-direction:column;padding:6px 2px}
.dpet-settings .dp-maker-grid button:last-child {position:absolute;right:2px;top:2px;padding:0;width:23px;min-height:23px;background:var(--surface)}
.dpet-settings .dp-unsaved {position:sticky;top:0;z-index:2;padding:9px 12px;background:var(--surface);border:1px solid #e9ae50;border-radius:10px;font-size:13px}
.dpet-settings .dp-settings-body {display:grid;gap:10px;grid-template-columns:minmax(0,1fr)}
.dpet-settings .dp-lines {margin-top:10px;font-size:13px}
.dpet-settings .dp-lines summary {cursor:pointer;color:var(--accent);font-weight:500}
.dpet-settings .dp-lines .dp-head {margin-top:12px}
.dpet-settings .dp-line {display:grid;grid-template-columns:minmax(54px,20%) 1fr auto;gap:6px;align-items:center;margin:6px 0}
.dpet-settings .dp-line :is(input,textarea),.dpet-settings .dp-lines select {min-width:0;padding:6px 8px;border-radius:7px;color:inherit;background:var(--surface);border:1px solid var(--rule);font:inherit}
.dpet-settings .dp-prompt {box-sizing:border-box;width:100%;max-height:18rem;overflow:auto;white-space:pre-wrap;overflow-wrap:anywhere;resize:vertical;font:inherit;line-height:1.55;background:var(--surface);color:inherit;padding:9px;border:1px solid var(--rule);border-radius:7px}
.dpet-settings .dp-persona>summary .dp-version {margin-left:auto}
.dpet-settings .dp-persona button[data-action=save-role]:not(:disabled) {background:var(--blue);border-color:var(--blue);color:white}
.dpet-settings .dp-persona .dp-prompt-field {display:grid;gap:6px;margin-top:10px}
.dpet-settings .dp-persona .dp-review {padding:8px 0;border-bottom:1px solid var(--rule)}
.dpet-settings .dp-models {margin:0;border-top:1px solid var(--rule)}
.dpet-settings .dp-models select {width:100%;min-width:0;max-width:100%;padding:6px;border:1px solid var(--rule);border-radius:6px;background:var(--surface);color:inherit;font:inherit}
.dpet-settings .dp-models .dp-line,.dpet-settings .dp-persona .dp-line {grid-template-columns:minmax(68px,22%) minmax(0,1fr);align-items:start}
.dpet-settings .dp-persona[open] {padding-bottom:12px}
.dpet-settings .dp-line textarea {resize:vertical;line-height:1.4}
.dpet-settings .dp-line textarea::placeholder {color:var(--muted);opacity:1}
.dpet-settings .dp-line button {padding:3px 7px}
.dpet-settings .dp-line label {font-size:12px;overflow-wrap:anywhere}
.dpet-settings .dp-example {display:flex;flex-wrap:wrap;gap:6px;justify-content:center;align-items:center;background:var(--soft);border-radius:10px;padding:10px;margin:6px 0}
.dpet-settings,.dpet-settings * {box-sizing:border-box}
.dpet-settings :is(button,input,select,a,summary,textarea):focus-visible {outline:2px solid var(--accent);outline-offset:2px}
.dpet-settings button,.dpet-settings a[download] {
  font:inherit; font-size:12px; font-weight:500; color:inherit; text-decoration:none;
  display:inline-flex; justify-content:center; align-items:center; gap:6px; min-height:30px;
  padding:4px 11px; background:transparent; border:1px solid var(--rule); border-radius:8px;
  cursor:pointer; transition:background .15s,border-color .15s; overflow-wrap:anywhere;
}
.dpet-settings button:disabled {opacity:.55;cursor:not-allowed}
.dpet-settings button:enabled:hover,.dpet-settings a[download]:hover {background:var(--soft);border-color:var(--muted)}
.dpet-settings .dp-choice {position:relative;min-width:0;display:flex}
.dpet-settings .dp-choice .dp-card {width:100%}
.dpet-settings button.dp-trash {position:absolute;top:5px;left:5px;width:27px;min-height:27px;padding:0;
  color:#db414b;background:var(--surface);border-color:color-mix(in srgb,#db414b 25%,transparent)}
.dpet-settings button.dp-trash:enabled:hover,.dpet-settings button[data-action="confirm-remove"] {background:#c62938;color:white;border-color:transparent}
.dpet-settings button[data-action="confirm-remove"]:enabled:hover {background:#a51e2b}
.dpet-settings .dp-confirm {font-size:13px;padding:12px 14px;border-radius:12px;overflow-wrap:anywhere;
  background:color-mix(in srgb,#e04451 5%,transparent);border:1px solid color-mix(in srgb,#e04451 45%,transparent)}
.dpet-settings .dp-confirm .dp-actions {justify-content:flex-end}
.dpet-settings .dp-confirm label {margin-right:auto;gap:8px;font-size:12px;min-height:32px}
.dpet-settings button[data-action="download-skin"] {background:var(--blue);color:white;border-color:transparent}
.dpet-settings button[data-action="download-skin"]:hover {background:#3653c3}
.dpet-settings .dp-heading {display:flex;align-items:center;gap:8px;font-size:15px;font-weight:600;margin:0;line-height:24px}
.dpet-settings .dp-heading svg {color:var(--accent);flex:none}
.dpet-settings .dp-head {display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}
.dpet-settings .dp-group {border:1px solid var(--rule);border-radius:12px;min-width:0}
.dpet-settings .dp-group>summary{list-style:none;display:flex;align-items:center;gap:10px;padding:14px;border-radius:11px}
.dpet-settings .dp-group>summary::-webkit-details-marker{display:none}
.dpet-settings .dp-group>summary>.dp-heading{margin-right:auto}
.dpet-settings .dp-group[open]>summary .dp-note{display:none}
.dpet-settings .dp-tour{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:8px;background:var(--tint);border-radius:9px;font-size:12px}
.dpet-settings .dp-tour div{flex:1 1 84px;min-width:0;text-align:center}
.dpet-settings .dp-tour progress{display:block;width:100%;height:6px;margin-top:4px;accent-color:var(--blue)}
.dpet-settings .dp-selective{width:100%;display:grid;gap:8px;padding:10px;background:var(--soft);border-radius:8px;box-sizing:border-box}
.dpet-settings .dp-selective .dp-toggle{min-height:30px}
.dpet-settings .dp-restore{border:1px solid var(--rule);border-radius:8px;padding:10px}
.dpet-settings .dp-restore :is(span,.dp-note){flex-basis:100%;overflow-wrap:anywhere}
.dpet-settings .dp-group>summary::after{content:'';width:6px;height:6px;flex:none;border:solid var(--muted);border-width:0 1.5px 1.5px 0;transform:rotate(-45deg);margin-right:3px}
.dpet-settings .dp-group>summary .dp-note{margin:0 0 0 auto;text-align:right;max-width:44%}
.dpet-settings .dp-group>summary:hover{background:var(--soft)}
.dpet-settings .dp-group[open]>summary{color:var(--accent);background:var(--tint);border-radius:11px 11px 0 0}
.dpet-settings .dp-group[open]>summary::after{transform:rotate(45deg)}
.dpet-settings .dp-group>.dp-panel{border:0}
.dpet-settings .dp-group-action{display:flex;justify-content:flex-end;padding:0 0 12px}
.dpet-settings .dp-scope{margin:0}
.dpet-settings .dp-motion{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center}
.dpet-settings .dp-motion select{max-width:120px}
.dpet-settings .dp-heading svg{flex:none}
.dpet-settings .dp-toggle[data-paused] .dp-caption{display:inline}
.dpet-settings .dp-pause{font-size:11px;display:inline-block;margin-left:6px;color:var(--muted);padding:2px 5px;background:var(--soft);border-radius:5px}
.dpet-settings .dp-toggle[data-paused]{cursor:default}
.dpet-settings .dp-toggle input:disabled{opacity:.48;cursor:not-allowed}
.dpet-settings .dp-invalid{color:color-mix(in srgb,#db414b 62%,currentColor);font-weight:600}
.dpet-settings :is(.dp-community,.dp-maker-meta) input[aria-invalid=true]{border-color:#db414b}
.dpet-settings [data-action=refresh-skins][aria-busy=true] svg {color:var(--accent)}
@media (prefers-reduced-motion:no-preference) {
  @keyframes dp-refresh-spin {to{transform:rotate(360deg)}}
  .dpet-settings [data-action=refresh-skins][aria-busy=true] svg {animation:dp-refresh-spin 1s linear infinite}
}
.dpet-settings .dp-field:has([aria-invalid=true]){border-color:#db7542}
.dpet-settings .dp-bubble-state{background:var(--soft);padding:8px;border-radius:8px}
.dpet-settings .dp-bubble-state span{flex:1 1 160px;margin:0}
.dpet-settings .dp-sections .dp-short{display:none}
.dpet-settings .dp-sections button{overflow-wrap:normal;word-break:normal}
.dpet-settings :is(button,summary,select,input,a):focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@container (max-width:450px) {
  .dpet-settings .dp-sections .dp-short{display:inline}
  .dpet-settings .dp-sections .dp-long{display:none}
  .dpet-settings .dp-group>summary{padding:12px 10px;gap:7px}
  .dpet-settings .dp-group>summary .dp-heading{font-size:13px;line-height:1.35}
}
@container (max-width:300px) {
  .dpet-settings .dp-sections{flex-wrap:wrap}
  .dpet-settings .dp-sections button:not([data-action=refresh-skins]){flex:1 1 38%}
}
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
.dpet-settings .dp-tabs {display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:4px;background:var(--soft);border-radius:12px}
.dpet-settings .dp-tabs button {border:none;color:var(--muted);min-height:34px;font-size:13px;gap:8px}
.dpet-settings .dp-tabs button[aria-pressed=true] {color:var(--accent);background:var(--surface);font-weight:600;box-shadow:0 1px 4px #101c3c1a,inset 0 0 0 1px var(--tint)}
.dpet-settings .dp-sections {display:flex;align-items:stretch;border-bottom:1px solid var(--rule);gap:6px}
.dpet-settings .dp-sections button {position:relative;min-width:0;border:none;border-radius:6px 6px 0 0;margin-bottom:-1px;color:var(--muted);padding:6px 10px 10px;font-size:13px}
.dpet-settings .dp-sections button[aria-pressed=true] {color:var(--accent);font-weight:600}
.dpet-settings .dp-sections button[aria-pressed=true]::after {content:"";position:absolute;bottom:0;left:6px;right:6px;height:2px;background:var(--accent);border-radius:3px}
.dpet-settings .dp-sections [data-action=refresh-skins] {display:inline-flex;align-items:center;gap:4px;margin-left:auto;flex:none;padding:4px 7px;margin-bottom:4px;border-radius:7px}
@container (max-width:420px){.dpet-settings .dp-sections [data-action=refresh-skins] span{display:none}}
.dpet-settings .dp-count,.dpet-settings .dp-version {padding:1px 7px;border-radius:9px;background:var(--tint);color:var(--accent);font-size:11px;font-variant-numeric:tabular-nums}
.dpet-settings .dp-empty {display:grid;justify-items:center;text-align:center;gap:10px;padding:24px 16px;
  font-size:13px;color:var(--muted);background:var(--soft);border-radius:12px}
.dpet-settings .dp-empty svg {width:25px;height:25px;color:var(--accent)}
.dpet-settings .dp-empty button {color:var(--accent);background:var(--surface)}
.dpet-settings .dp-loading {font-size:12px;color:var(--accent);text-align:center}
.dpet-settings .dp-warning {padding:9px 12px;font-size:12px;background:color-mix(in srgb,#e9ae50 12%,transparent);border-left:3px solid #d99a32;border-radius:6px}
.dpet-settings .dp-feedback {background:var(--tint);padding:9px 12px;border-radius:8px;overflow-wrap:anywhere;font-size:13px}
.dpet-settings .dp-contributions {display:grid;gap:12px;grid-template-columns:minmax(0,1fr)}
.dpet-settings .dp-contributions .dp-actions {flex-wrap:wrap}
.dpet-settings .dp-contributions input[type=text] {flex:1 1 135px}
.dpet-settings .dp-contributions .dp-detail>strong {font-size:14px}
.dpet-settings .dp-search {display:flex;gap:8px;flex-wrap:wrap}
.dpet-settings .dp-search :is(input,select) {min-height:34px;max-width:100%}
.dpet-settings .dp-cards {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(111px,100%),1fr));gap:10px}
.dpet-settings .dp-card {position:relative;display:flex;flex-direction:column;align-items:center;justify-content:space-between;
  gap:4px;min-width:0;border:1px solid var(--rule);border-radius:12px;padding:10px 5px 9px;text-align:center}
.dpet-settings .dp-choice .dp-card {background:linear-gradient(180deg,var(--soft),transparent 75%);transition:background-color .15s,border-color .15s,box-shadow .15s}
.dpet-settings .dp-choice .dp-card[data-skin-active="false"]:hover {background-color:var(--tint);border-color:var(--accent)}
.dpet-settings .dp-choice .dp-card[data-skin-active="true"] {border-color:var(--accent);box-shadow:inset 0 0 0 .5px var(--blue);background:linear-gradient(165deg,var(--tint),transparent),var(--tint)}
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
.dpet-settings .dp-item select,.dpet-settings .dp-detail select,.dpet-settings .dp-community :is(input,select) {background:var(--surface);color:inherit;font:inherit;font-size:12px;min-width:0;max-width:100%;border:1px solid var(--rule);border-radius:8px;padding:6px}
.dpet-settings .dp-link,.dpet-settings .dp-tags {font-size:12px;color:var(--accent);overflow-wrap:anywhere}
.dpet-settings button.dp-fav {position:absolute;right:4px;top:4px;background:var(--surface);padding:3px 7px;font-size:16px}
.dpet-settings button.dp-fav[aria-pressed=true] {color:var(--accent);background:var(--tint)}
.dpet-settings .dp-listing {position:relative;display:grid;grid-template-columns:104px minmax(0,1fr);gap:10px 14px;border:1px solid var(--rule);border-radius:14px;padding:14px;overflow-wrap:anywhere}
.dpet-settings .dp-cover {grid-row:1 / 3;display:grid;place-items:center;border-radius:12px;background:var(--soft);min-height:104px;align-self:start}
.dpet-settings .dp-description {padding-right:32px;min-width:0}
.dpet-settings button[data-action=view-author] {color:var(--accent);min-height:22px;border:none;padding:0;background:none}
.dpet-settings button[data-action=view-author]:hover {text-decoration:underline;background:none}
.dpet-settings .dp-listing-actions {display:flex;align-items:center;flex-wrap:wrap;gap:8px}
.dpet-settings .dp-listing .dp-fav {top:10px;right:10px;background:transparent;border:none}
.dpet-settings .dp-listing .dp-store-info {grid-column:1/-1;border-top:1px solid var(--rule);padding-top:8px;font-size:12px;color:var(--muted)}
.dpet-settings .dp-sheet {grid-column:1/-1;display:grid;gap:10px}
.dpet-settings .dp-sheet img {width:100%;border-radius:9px}
.dpet-settings .dp-filters {font-size:13px;color:var(--muted)}
.dpet-settings summary {cursor:pointer}
.dpet-settings .dp-drafts{display:grid;grid-template-columns:repeat(auto-fit,minmax(106px,1fr));gap:6px;margin-block:10px}
.dpet-settings .dp-drafts button{display:grid;justify-items:center;white-space:normal;overflow-wrap:anywhere;min-width:0;height:auto;gap:3px}
.dpet-settings .dp-drafts button[aria-current]{background:var(--tint);opacity:1}
.dpet-settings .dp-batch{border:1px dashed var(--accent);border-radius:10px;padding:10px;margin-block:10px}
.dpet-settings .dp-batch p{margin:5px 0 0}
.dpet-settings .dp-quick-preview{justify-self:center}
.dpet-settings [data-action=quick-install]:enabled{background:var(--blue);color:white}
.dpet-settings .dp-start .dp-note{flex:1 1 160px}
.dpet-settings .dp-start [data-action=start-making]{color:var(--accent);border-color:var(--accent);font-weight:600}
.dpet-settings .dp-single{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.dpet-settings .dp-single>span:last-child{flex:1 1 145px}
.dpet-settings .dp-create .dp-modes{display:grid;grid-template-columns:1fr 1fr;background:var(--soft);padding:4px;border-radius:10px;gap:4px}
.dpet-settings .dp-create .dp-modes button{border-color:transparent}
.dpet-settings .dp-create .dp-modes [aria-pressed=true]{background:var(--surface);color:var(--accent);border-color:var(--rule);font-weight:600}
.dpet-settings .dp-quick .dp-note{margin:0}
.dpet-settings .dp-quick [data-action=quick-image]{width:100%;border:1px dashed var(--accent);color:var(--accent);min-height:42px}
.dpet-settings [hidden] {display:none!important}
.dpet-settings textarea {font:inherit;resize:vertical;max-width:100%;min-width:0}
.dpet-settings input[type=file] {max-width:100%;font:inherit}
.dpet-settings .dp-detail {display:grid;grid-template-columns:minmax(0,1fr);overflow-wrap:anywhere;gap:10px;min-width:0;padding:14px;border:1px solid var(--rule);border-radius:12px;font-size:13px}
.dpet-settings .dp-current {gap:0;padding:0 16px}
.dpet-settings .dp-current>div,.dpet-settings :is(.dp-current,.dp-chat-area)>details,.dpet-settings .dp-current>.dp-profile {border-top:1px solid var(--rule);margin:0}
.dpet-settings .dp-action-options summary{font-size:12px;cursor:pointer;color:var(--muted)}
.dpet-settings .dp-action-options label{padding-top:6px}
.dpet-settings .dp-current>.dp-local {padding-block:10px}
.dpet-settings .dp-local .dp-head .dp-note {flex:1 1 190px;margin:0}
.dpet-settings .dp-local .dp-actions {justify-content:flex-end}
.dpet-settings .dp-current>.dp-identity {border:none;padding:14px 0;display:grid;gap:3px;grid-template-columns:minmax(0,1fr)}
.dpet-settings .dp-name {display:flex;align-items:center;gap:8px;font-size:15px;flex-wrap:wrap;min-width:0}
.dpet-settings .dp-current .dp-profile {padding:0 0 12px;gap:3px}
.dpet-settings :is(.dp-current,.dp-chat-area)>details>summary,.dpet-settings .dp-current button[data-action=preview-toggle] {
  display:flex;align-items:center;gap:8px;font-size:13px;font-weight:500;color:inherit;min-height:42px;
  padding:8px 0;list-style:none;width:100%;border:0;border-radius:0;justify-content:space-between;text-align:left}
.dpet-settings :is(.dp-current,.dp-chat-area)>details>summary::-webkit-details-marker {display:none}
.dpet-settings :is(.dp-current,.dp-chat-area)>details>summary::after,.dpet-settings .dp-current button[data-action=preview-toggle]::after {
  content:"";flex:none;width:6px;height:6px;margin-right:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(-45deg);color:var(--muted)}
.dpet-settings :is(.dp-current,.dp-chat-area)>details[open]>summary::after,.dpet-settings .dp-current button[data-action=preview-toggle][aria-expanded=true]::after {transform:rotate(45deg)}
.dpet-settings :is(.dp-current,.dp-chat-area)>details[open] {padding-bottom:10px}
.dpet-settings :is(.dp-current,.dp-chat-area)>details>summary:hover,.dpet-settings :is(.dp-current,.dp-chat-area)>details[open]>summary,
.dpet-settings .dp-current button[data-action=preview-toggle]:is(:hover,[aria-expanded=true]) {color:var(--accent);background:none}
.dpet-settings .dp-chat {display:flex;align-items:center;flex-wrap:wrap;gap:6px 10px}
.dpet-settings .dp-current>.dp-chat-area {border:none}
.dpet-settings .dp-chat-area>.dp-chat {padding:11px 0}
.dpet-settings .dp-current .dp-chat button:not(:disabled) {background:var(--blue);border-color:var(--blue);color:white}
.dpet-settings .dp-current .dp-chat-area .dp-persona {margin:0}
.dpet-settings .dp-chat-copy {flex:1 1 180px;min-width:0;font-size:12px;overflow-wrap:anywhere}
.dpet-settings .dp-chat-copy .dp-note {margin:0}
.dpet-settings .dp-chat-copy [data-action=chat-status] {font-weight:600}
.dpet-settings .dp-current .dp-chat button[data-action=chat-replace]:not(:disabled) {background:var(--surface);color:inherit;border-color:var(--rule)}
.dpet-settings .dp-feedback>span {flex:1 1 175px}
.dpet-settings .dp-models .dp-model-caption{flex:1;min-width:0;text-align:right;margin:0}
.dpet-settings .dp-edited{font-size:12px;color:var(--accent);background:var(--tint);border-radius:6px;padding:5px 8px;overflow-wrap:anywhere}
.dpet-settings .dp-current .dp-actions{margin-top:0}
.dpet-settings .dp-action-options {border-top:1px solid var(--rule);padding-top:8px}
.dpet-settings .dp-action-options .dp-size {font-size:12px;gap:8px;flex-wrap:wrap}
.dpet-settings .dp-action-options .dp-size input{min-width:70px}
.dpet-settings .dp-action-options .dp-size span{min-width:40px;text-align:right;font-variant-numeric:tabular-nums}
.dpet-settings .dp-chat button {color:var(--accent)}
.dpet-settings .dp-current .dp-actions {padding-block:6px}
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
@container (min-width:305px) and (max-width:473px) {
  .dpet-settings .dp-cards:has(>.dp-choice:nth-child(3):last-child) {grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
}
@container (max-width:473px) {
  .dpet-settings .dp-cards {grid-template-columns:repeat(2,minmax(0,1fr))}
  .dpet-settings .dp-panel {padding:0 11px}
  .dpet-settings .dp-fields {gap:5px}
  .dpet-settings .dp-field {flex-wrap:wrap;padding:6px;gap:2px}
  .dpet-settings .dp-field span {width:100%}
  .dpet-settings .dp-field input {text-align:left}
  .dpet-settings .dp-tabs button {padding:4px 6px}
  .dpet-settings .dp-sections {gap:2px}
  .dpet-settings .dp-sections button {flex:auto;padding:5px 3px 9px;font-size:12px;line-height:1.3;gap:3px}
  .dpet-settings .dp-sections [data-action=refresh-skins] {padding:4px}
  .dpet-settings .dp-current {padding-inline:12px}
}
@container (max-width:380px) {
  .dpet-settings .dp-sections button {padding-inline:2px}
  .dpet-settings .dp-search :is(input,select) {width:100%!important;flex-basis:100%!important}
  .dpet-settings .dp-listing {grid-template-columns:76px minmax(0,1fr);padding:11px;gap:10px}
  .dpet-settings .dp-cover {grid-row:1;min-height:76px}
  .dpet-settings .dp-listing-actions {grid-column:1/-1}
  .dpet-settings .dp-listing .dp-fav {top:5px;right:5px}
}
@container (max-width:380px) {
  .dpet-settings .dp-confirm label {width:100%;justify-content:flex-start}
  .dpet-settings .dp-confirm button {flex:1}
}
@media (prefers-reduced-motion:reduce) {.dpet-settings *,.dpet-settings *::before{transition:none!important}}
@media (forced-colors:active) {.dpet-settings input[role="switch"]{appearance:auto;padding:0}.dpet-settings input[role="switch"]::before{display:none}}
`
