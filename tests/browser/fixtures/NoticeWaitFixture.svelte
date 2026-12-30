<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Notice from '../../../components/Notice/Notice.svelte';

	// Every notice whose action can wait, in a column of a phone. All of them wait at once, while `waiting` is on: `window.wait` turns it on and off.
	const { theme = 'light' }: { theme?: string } = $props();
	const LONG = 'Te avisamos en cuanto tu pedido esté listo, y también si cambia el día en que llega.';
	type Case = Omit<ComponentProps<typeof Notice>, 'children' | 'busy'> & { id: string };
	const cases: Case[] = [
		{ id: 'short', tone: 'info', title: 'Activa los avisos', text: 'Toca para recibirlos.', busyLabel: 'Activando…' },
		{ id: 'long-text', tone: 'warning', title: 'Activa los avisos', text: LONG, busyLabel: 'Activando…' },
		{ id: 'long-wait', tone: 'success', title: 'Activa los avisos', text: 'Toca para recibirlos.', busyLabel: LONG },
		{ id: 'same', tone: 'danger', title: 'No se pudo guardar', text: 'Toca para intentar de nuevo.' },
		{ id: 'untitled', tone: 'info', text: 'Toca para recibirlos.', busyLabel: 'Activando…' }
	];
	let waiting = $state(false);
	let taps = $state(0);
	const tap = () => taps++;
	$effect(() => {
		(window as unknown as { wait: (on: boolean) => void }).wait = (on) => (waiting = on);
	});
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:grid;gap:16px;width:358px">
	{#each cases as { id, ...props } (id)}
		<div {id}><Notice {...props} busy={waiting} onactivate={tap} /></div>
	{/each}
	<div id="own"><Notice tone="info" title="Activa los avisos" busyLabel="Activando…" busy={waiting} onactivate={tap}>Toca para <em>recibirlos</em>.</Notice></div>
	<div id="off"><Notice tone="info" title="Activa los avisos" text="Toca para recibirlos." busyLabel="Activando…" busy={waiting} disabled onactivate={tap} /></div>
	<output id="taps">{taps}</output>
</div>
