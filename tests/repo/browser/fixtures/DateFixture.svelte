<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:16px">
	<input class="t-input" id="text" type="text" value="Texto" />
	<input class="t-input" id="date" type="date" value="2026-11-22" />
	<div class="t-range">
		<input class="t-input" id="from" type="time" value="09:00" />
		<span>a</span>
		<input class="t-input" id="to" type="time" value="18:00" />
	</div>
	<div class="t-affix" id="idate-wrap"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-80q-33 0-56.5-23.5T120-160v-560q0-33 23.5-56.5T200-800h40v-80h80v80h320v-80h80v80h40q33 0 56.5 23.5T840-720v560q0 33-23.5 56.5T760-80H200Zm0-80h560v-400H200v400Zm0-480h560v-80H200v80Zm0 0v-80 80Z" /></svg><input class="t-input" id="idate" type="date" value="2026-11-22" /></div>
	<div class="t-range">
		<div class="t-affix"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z" /></svg><input class="t-input" id="ifrom" type="time" value="09:00" /></div>
		<span>a</span>
		<div class="t-affix"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z" /></svg><input class="t-input" id="ito" type="time" value="18:00" /></div>
	</div>
</div>
