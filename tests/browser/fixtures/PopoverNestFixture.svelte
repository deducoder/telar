<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Popover from '../../../components/Popover/Popover.svelte';

	// Popovers that open from others: A holds B, C is on its own and A opens a dialog that is written next to it and holds D. `keep`: A stays
	// open whatever closes it
	let { theme = 'light', keep = '' }: { theme?: string; keep?: string } = $props();
	let [a, b, c, d, asking] = $state([false, false, false, false, false]);
</script>

{#snippet letter(id: string)}<span id={id}>{id.toUpperCase()}</span>{/snippet}
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;font:400 16px/24px var(--font-text)">
	<div style="display:flex;gap:300px;padding:100px 300px">
		<Popover bind:open={a} label="A" triggerClass="t-btn" align="start" beforeclose={() => (keep ? false : undefined)}>
			{#snippet trigger()}{@render letter('a')}{/snippet}
			<button type="button" id="ask" onclick={() => (asking = true)}>Preguntar</button>
			<Popover bind:open={b} label="B" triggerClass="t-btn" align="start">{#snippet trigger()}{@render letter('b')}{/snippet}<button type="button">Uno</button></Popover>
		</Popover>
		<Popover bind:open={c} label="C" triggerClass="t-btn">{#snippet trigger()}{@render letter('c')}{/snippet}<button type="button">Uno</button></Popover>
	</div>
	<Dialog bind:open={asking} label="Pregunta">
		<Popover bind:open={d} label="D" triggerClass="t-btn">{#snippet trigger()}{@render letter('d')}{/snippet}<button type="button">Uno</button></Popover>
		<button type="button" id="done" onclick={() => (asking = false)}>Listo</button>
	</Dialog>
	<output id="open">{[a && 'a', b && 'b', c && 'c', d && 'd'].filter(Boolean).join(' ')}</output>
</div>
