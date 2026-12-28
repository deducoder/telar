<script lang="ts">
	import type { ComponentProps } from 'svelte';
	import Button from '../../../components/Button/Button.svelte';
	import BottomAction from '../../../components/BottomAction/BottomAction.svelte';

	// Every button that can wait, each with something beside it, and two pairs of decisions, as wide as in a dialog of a phone of 375.
	// All of them wait at once, while `waiting` is on: `window.wait` turns it on and off.
	const { theme = 'light' }: { theme?: string } = $props();
	const ICON = 'M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z';
	type Case = Omit<ComponentProps<typeof Button>, 'children'> & { id: string; text: string; icon?: boolean };
	const cases: Case[] = [
		{ id: 'normal', text: 'Guardar', busyLabel: 'Guardando' },
		{ id: 'longer', text: 'Pagar', busyLabel: 'Procesando el pago', variant: 'secondary' },
		{ id: 'shorter', text: 'Guardar todos los cambios', busyLabel: 'Guardando', variant: 'tonal' },
		{ id: 'small', text: 'Aceptar', busyLabel: 'Aceptando', small: true },
		{ id: 'text', text: 'Reintentar', busyLabel: 'Reintentando', variant: 'text' },
		{ id: 'icon', text: 'Agregar', busyLabel: 'Agregando', icon: true },
		{ id: 'same', text: 'Eliminar', variant: 'destructive' },
		{ id: 'same-small', text: 'Enviar', small: true },
		{ id: 'same-icon', text: 'Subir', icon: true, small: true }
	];
	// The second one has just the room its label asks for
	const PAIRS = [
		{ id: 'pair', text: 'Eliminar', busyLabel: 'Eliminando', width: 279 },
		{ id: 'pair-same', text: 'Eliminar todo', busyLabel: undefined, width: 279 }
	];
	let waiting = $state(false);
	let taps = $state(0);
	let sent = $state(0);
	const tap = () => taps++;
	$effect(() => {
		(window as unknown as { wait: (on: boolean) => void }).wait = (on) => (waiting = on);
	});
</script>

{#snippet beside()}<span class="beside">Sigue</span>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:grid;gap:16px;justify-items:start">
	{#each cases as { id, text, icon, ...props } (id)}
		<div class="case" {id} style="display:flex;align-items:center;gap:8px">
			<Button {...props} busy={waiting} onclick={tap}>{#if icon}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ICON} /></svg>{/if}{text}</Button>{@render beside()}
		</div>
	{/each}
	{#each PAIRS as { id, text, busyLabel, width } (id)}
		<div class="case" {id} style="width:{width}px">
			<div class="t-decide"><Button variant="secondary" busy={waiting} {busyLabel} onclick={tap}>{text}</Button><button type="button" class="t-btn t-btn--primary beside">Conservar</button></div>
		</div>
	{/each}
	<form
		id="form"
		onsubmit={(event) => {
			event.preventDefault();
			sent++;
		}}
	>
		<input class="t-input" id="field" aria-label="Nombre" />
		<Button type="submit" busy={waiting} busyLabel="Enviando">Enviar</Button>
	</form>
	<div class="case" id="bottom" style="width:328px"><BottomAction label="Continuar" busyLabel="Enviando" icon={ICON} busy={waiting} onclick={tap} /></div>
	<output id="taps">{taps}</output><output id="sent">{sent}</output>
</div>
