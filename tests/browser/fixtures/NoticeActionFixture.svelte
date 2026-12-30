<script lang="ts">
	// The notice with an action as a link and as a button that acts in the page, side by side in a column of a phone, and the button
	// while it cannot be used: disabled, and waiting (is-busy, with aria-busy and aria-disabled, which keep the focus).
	let { theme = 'light' }: { theme?: string } = $props();
	const info = 'M440-280h80v-240h-80v240Zm40-400q17 0 28.5-11.5T520-720q0-17-11.5-28.5T480-760q-17 0-28.5 11.5T440-720q0 17 11.5 28.5T480-680Z';
	const chev = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	const log: string[] = ((window as unknown as { __clicks: string[] }).__clicks = []);
</script>

{#snippet body()}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={info} /></svg>
	<span><b>Activa las notificaciones</b>Te avisamos cuando tu pedido esté listo.</span>
	<span class="chev"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={chev} /></svg></span>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px;width:358px">
	<a id="link" href="#permiso" class="t-notice t-notice--info t-notice--action" onclick={(event) => event.preventDefault()}>{@render body()}</a>
	<button id="button" type="button" class="t-notice t-notice--info t-notice--action" onclick={() => log.push('button')}>{@render body()}</button>
	<button id="disabled" type="button" class="t-notice t-notice--info t-notice--action" disabled onclick={() => log.push('disabled')}>{@render body()}</button>
	<button id="busy" type="button" class="t-notice t-notice--info t-notice--action is-busy" aria-busy="true" aria-disabled="true">{@render body()}</button>
</div>
