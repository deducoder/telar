<script lang="ts">
	import { mount, unmount } from 'svelte';
	import Button from '../../../components/Button/Button.svelte';
	import BottomAction from '../../../components/BottomAction/BottomAction.svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import IconButton from '../../../components/IconButton/IconButton.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';
	import Alone from './GroupAlone.svelte';

	/** Buttons that leave the group they were written in: into a dialog over a sheet, and as a link once they are on. And one whose group is the first thing of a shadow root. */
	let { theme = 'light', piece = 'layer' }: { theme?: string; piece?: string } = $props();
	let off = $state(true);
	let going = $state(false);
	$effect(() => void Object.assign(window, { load: () => void (off = false), go: () => void (going = true) }));

	const shadow = (host: HTMLElement) => {
		const alone = mount(Alone, { target: host.attachShadow({ mode: 'open' }) });
		return () => void unmount(alone);
	};
</script>

{#snippet icon()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-240v-480h480v480z" /></svg>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px">
	{#if piece === 'layer'}
		<Sheet open title="Pedido" closeLabel="Cerrar">
			<fieldset id="saving" disabled style="border:0;margin:0;padding:0">
				<Dialog open label="Guardar el pedido">
					Se guarda con tus cambios.
					{#snippet footer()}<div id="moved"><Button busy busyLabel="Guardando">Guardar</Button></div>{/snippet}
				</Dialog>
			</fieldset>
		</Sheet>
	{:else if piece === 'link'}
		<fieldset disabled={off} style="border:0;margin:0;padding:0">
			<div id="icon"><IconButton href="#pedido" disabled={off} busy={going} label="Ver el pedido">{@render icon()}</IconButton></div>
			<div id="bottom"><BottomAction href="#pedido" disabled={off} busy={going} label="Ver el pedido" busyLabel="Abriendo" /></div>
		</fieldset>
	{:else}
		<div id="shadow" {@attach shadow}></div>
	{/if}
</div>
