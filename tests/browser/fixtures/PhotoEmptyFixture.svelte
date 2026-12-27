<script lang="ts">
	// The place of a photo with it and without it, large and as the thumb of a row
	let { theme = 'light' }: { theme?: string } = $props();
	const IMAGE = 'M200-120q-33 0-56.5-23.5T120-200v-560q0-33 23.5-56.5T200-840h560q33 0 56.5 23.5T840-760v560q0 33-23.5 56.5T760-120H200Zm0-80h560v-560H200v560Zm40-80h480L570-480 450-320l-90-120-120 160Z';
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={IMAGE} /></svg>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	<div style="display:flex;gap:16px">
		<div class="t-imgwrap t-img--1x1" style="width:155px"><span class="t-img" id="full" style="display:block;aspect-ratio:1/1"></span></div>
		<div class="t-imgwrap t-img--1x1" style="width:155px"><span class="t-img t-img--empty" id="empty" style="aspect-ratio:1/1">{@render icon()}</span></div>
	</div>
	<div style="display:flex"><span class="t-img t-img--thumb" id="loose"></span></div>
	<div class="t-row"><span class="ph t-img t-img--thumb" id="thumb"></span><span id="with">Elemento uno<small>Descripción breve</small></span></div>
	<div class="t-row"><span class="ph t-img t-img--thumb t-img--empty" id="no-thumb">{@render icon()}</span><span id="without">Elemento dos<small>Descripción breve</small></span></div>
</div>
