<script lang="ts">
	import Dialog from '../../../components/Dialog/Dialog.svelte';
	import Select from '../../../components/Select/Select.svelte';
	import Sheet from '../../../components/Sheet/Sheet.svelte';

	/** A Select in what covers the page, after a button and as its last control. */
	let { box = 'sheet', rich = '' }: { box?: 'sheet' | 'dialog'; rich?: string } = $props();
	let open = $state(false);
	let value = $state<string | null>(null);
	const options = $derived(Array.from({ length: 20 }, (_, at) => ({ value: `o${at}`, label: `Opción ${at + 1}`, detail: rich ? 'Dice algo más' : undefined })));
</script>

{#snippet form()}
	<button type="button" id="first">Antes</button>
	<Select id="pick" label="Forma de pago" {options} bind:value />
{/snippet}

<div class="telar" data-theme="light" style="min-height:100vh">
	<button type="button" id="opener" onclick={() => (open = true)}>Abrir</button>
	<output id="open">{open}</output>
	<output id="value">{JSON.stringify(value)}</output>
	{#if box === 'sheet'}<Sheet bind:open title="Pago" closeLabel="Cerrar">{@render form()}</Sheet>{:else}<Dialog bind:open label="Pago">{@render form()}</Dialog>{/if}
</div>
