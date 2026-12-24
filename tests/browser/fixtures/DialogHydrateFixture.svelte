<script lang="ts">
	import { hydrate, onMount } from 'svelte';
	import Dialog from '../../../components/Dialog/Dialog.svelte';

	// `html`: the dialog as the server drew it. It takes life only when «Llega» is pressed, as a script that is late.
	const { theme = 'light', html = '', ...props }: { theme?: string; html?: string } & Record<string, string> = $props();
	let place = $state<HTMLElement>();
	onMount(() => {
		place!.innerHTML = html;
	});
	const arrive = () => hydrate(Dialog, { target: place!, props: { ...props, destructive: true } as never });
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<button type="button" id="ask" popovertarget="late">Eliminar</button>
	<div bind:this={place}></div>
	<button type="button" id="arrive" onclick={arrive}>Llega</button>
</div>
