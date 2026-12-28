<script lang="ts">
	import Button from '../../Button/Button.svelte';
	import IconButton from '../../IconButton/IconButton.svelte';
	import OptionGroup from '../../OptionGroup/OptionGroup.svelte';
	import Tooltip from '../Tooltip.svelte';

	/** A Tooltip around each control of the product: `described` is what the product says of it. */
	let { text = 'Lo ven todos', described, kind = 'button', name = 'Publicar' }: { text?: string; described?: string; kind?: string; name?: string } = $props();
</script>

<span id="own">Lo del producto</span>
<Tooltip {text}>
	{#if kind === 'button'}<Button aria-describedby={described}>{name}</Button>
	{:else if kind === 'icon'}<IconButton label={name}><svg></svg></IconButton>
	{:else if kind === 'nested'}<Tooltip text="Dentro"><Button>{name}</Button></Tooltip>
	{:else if kind === 'nested two'}<div><Tooltip text="Dentro"><Button>{name}</Button></Tooltip><Button>Otro</Button></div>
	{:else if kind === 'button and icon'}<Button>{name}</Button><IconButton label="Copiar"><svg></svg></IconButton>
	{:else if kind === 'labelled'}<button type="button" aria-labelledby="own">x</button>
	{:else if kind === 'options'}<OptionGroup label="Orden" options={[{ value: 'a', label: 'Uno' }, { value: 'b', label: 'Dos' }]} value="b" />
	{:else}<label>{name}<input /></label>{/if}
</Tooltip>
