<script lang="ts">
	import Notice from '../../../../components/Notice/Notice.svelte';

	// Notice with its action as a link and as a button that acts in the page and then waits, in a column of a phone.
	let { theme = 'light' }: { theme?: string } = $props();
	const counter = window as unknown as { __done: number };
	counter.__done = 0;
	let busy = $state(false);
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px;width:358px">
	<div id="link"><Notice tone="info" title="Activa las notificaciones" text="Te avisamos cuando tu pedido esté listo." href="#permiso" /></div>
	<div id="button">
		<Notice
			tone="info"
			title="Activa las notificaciones"
			text="Te avisamos cuando tu pedido esté listo."
			onactivate={() => {
				counter.__done++;
				busy = true;
			}}
			{busy}
		/>
	</div>
</div>
