<script lang="ts">
	import Popover from '../../../components/Popover/Popover.svelte';

	// Rows that open a popover, and with `plain` the same ones alone. `kind`: rows of a `list` in a group, with one alone between them, a `card`, or `rows` (`t-row`)
	let { theme = 'light', plain = '', kind = 'list' }: { theme?: string; plain?: string; kind?: string } = $props();
	const row = $derived(kind === 'rows' ? 't-row' : 't-dl-row');
	const ARROW = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
</script>

{#snippet says(name: string, value: string)}{#if kind === 'rows'}<span>{name}<small>{value}</small></span>{:else}{name}<span class="v">{value}</span>{/if}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={ARROW} /></svg>{/snippet}
{#snippet one(id: string, name: string, value: string)}
	{#if plain && kind === 'rows'}<a class={row} data-row={id} href="#{id}">{@render says(name, value)}</a>
	{:else if plain}<button type="button" class={row} data-row={id}>{@render says(name, value)}</button>
	{:else}<Popover label="Detalle" triggerClass={row}>{#snippet trigger()}{@render says(name, value)}{/snippet}<dl><dt>Una parte</dt><dd>$400</dd><dt class="is-total">Total</dt><dd class="is-total">$480</dd></dl></Popover>{/if}
{/snippet}
{#snippet all()}{@render one('a', 'Subtotal', '$480')}{@render one('b', 'Envío', '$60')}{#if kind !== 'rows'}<button type="button" class={row} data-row="c">{@render says('Notas', 'Ninguna')}</button>{/if}{@render one('d', 'Total', '$540')}{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	{#if kind === 'rows'}<div class="t-stack">{@render all()}</div>
	{:else if kind === 'card'}<div class="t-card"><div class="t-dl">{@render all()}</div></div>
	{:else}<div class="t-group"><div class="t-dl">{@render all()}</div></div>{/if}
</div>
