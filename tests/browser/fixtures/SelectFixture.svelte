<script lang="ts">
	import { untrack } from 'svelte';
	import Select from '../../../components/Select/Select.svelte';

	/** `given` is what the product passes to `Select`, as JSON, over a list of three names. With `refuse` the product puts back that value after each choice (`nothing` is none). */
	let { theme = 'light', given = '{}', top = '0', left = '0', wide = '328', place = 'field', refuse = '' }: { theme?: string; given?: string; top?: string; left?: string; wide?: string; place?: string; refuse?: string } = $props();
	let props = $state(untrack(() => ({ id: 'pick', label: 'Forma de pago', name: 'method', options: [{ value: 'cash', label: 'Efectivo' }, { value: 'card', label: 'Tarjeta' }, { value: 'transfer', label: 'Transferencia' }], value: null, ...JSON.parse(given) })));
	/** Written as a product does, prop by prop: what does not change is not passed again. */
	const fixed = [{ value: 'cash', label: 'Efectivo' }, { value: 'card', label: 'Tarjeta' }];
	const back = $derived(refuse === 'nothing' ? null : refuse);
	let kept = $state<string | null>(untrack(() => back) || null);
	/** What the form was sent with, and what the product heard, each time. */
	let sent = $state<string[]>([]);
	let heard = $state<(string | null)[]>([]);
	/** The product changes what it passes: `change({ error: '…' })`. */
	$effect(() => {
		Object.assign(window, { change: (next: object) => Object.assign(props, next) });
	});
</script>

{#snippet piece()}{#if refuse}<Select id="pick" label="Forma de pago" name="method" options={fixed} error={kept ? undefined : 'Elige otra.'} bind:value={kept} onchange={(value) => {
	heard.push(value);
	kept = back;
}} />{:else}<Select {...props} bind:value={props.value} onchange={(value) => heard.push(value)} />{/if}{/snippet}

<!-- A list in the form of a product, `top` under the start of the page and `left` from its side -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<form
		method="post"
		style="width:{wide}px;max-width:100%;margin:{top}px 0 0 {left}px"
		onsubmit={(event) => {
			event.preventDefault();
			sent.push(JSON.stringify([...new FormData(event.currentTarget)]));
		}}
	>
		<button type="button" id="before">Antes</button>
		{#if place === 'row'}<div class="t-group"><div class="t-line" id="row"><span>Forma de pago</span>{@render piece()}</div></div>{:else}{@render piece()}{/if}
		<button type="submit" id="send">Enviar</button>
		<button type="reset" id="reset">Empezar de nuevo</button>
	</form>
	<output id="value">{JSON.stringify(refuse ? kept : props.value)}</output>
	<output id="heard">{JSON.stringify(heard)}</output>
	<output id="sent">{sent.join(' ')}</output>
</div>
