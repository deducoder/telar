<script lang="ts">
	import FlowScreen from '../../../../components/FlowScreen/FlowScreen.svelte';

	// The head of a flow screen: given to the component (`title`, `subtitle`, `notice`) or written by hand with its public classes (`classes`)
	let { theme = 'light', head = 'props', subtitle = 'yes', notice = '' }: { theme?: string; head?: string; subtitle?: string; notice?: string } = $props();
	const title = 'Título de la pantalla';
	const lede = 'Una frase corta del producto.';
</script>

{#snippet warning()}
	<div class="t-notice t-notice--info" role="status" id="notice"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Z" /></svg><div><b>Aviso del producto</b><p id="notice-text" style="margin:0">El producto escribe su aviso.</p></div></div>
{/snippet}
{#snippet fields()}
	{#if head === 'classes'}
		<div class="t-flow-head"><h1>{title}</h1>{#if subtitle}<p>{lede}</p>{/if}{#if notice}<div class="t-flow-notice">{@render warning()}</div>{/if}</div>
	{/if}
	<div class="t-field" id="field"><label class="t-label" for="f">Campo</label><input class="t-input" id="f" /></div>
{/snippet}
{#snippet action()}<button type="button" class="t-btn t-btn--primary t-btn--block">Continuar</button>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	<span id="muted" style="position:absolute;color:var(--text-muted)" aria-hidden="true"></span>
	{#if head === 'classes'}
		<FlowScreen children={fields} {action} />
	{:else}
		<FlowScreen title={head === 'none' ? undefined : title} subtitle={subtitle ? lede : undefined} notice={notice ? warning : undefined} children={fields} {action} />
	{/if}
</div>
