<script lang="ts">
	import FlowScreen from '../../../../components/FlowScreen/FlowScreen.svelte';

	let {
		theme = 'light',
		line = 'high',
		variant = 'plain',
		secondary = '',
		tall = '',
		pair = '',
		form = '',
		link = ''
	}: { theme?: string; line?: string; variant?: string; secondary?: string; tall?: string; pair?: string; form?: string; link?: string } = $props();
</script>

{#snippet back()}<button type="button" class="t-iconbtn" id="back" aria-label="Regresar">‹</button>{/snippet}
{#snippet help()}<button type="button" class="t-iconbtn" id="help" aria-label="Ayuda">?</button>{/snippet}
{#snippet fields()}
	<div class="t-field" id="field"><label class="t-label" for="f">Campo</label><input class="t-input" id="f" /></div>
	{#if link || form}<button type="button" class="t-link" id="forgot">¿Olvidaste tu contraseña?</button>{/if}
{/snippet}
{#snippet content()}
	{#if variant === 'state'}
		<div class="t-statehead"><span class="ico"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M160-160h640v-640H160Z" /></svg></span><h1 id="title">Sin conexión</h1><p>Vuelve cuando tengas señal.</p></div>
	{:else}
	<div class="t-flow-head">
		<h1 id="title">Título de la pantalla</h1>
		{#if variant === 'notice'}<p id="notice">Un aviso ocupa el lugar del subtítulo.</p>{:else if variant === 'plain'}<p>Un subtítulo corto.</p>{/if}
	</div>
	{/if}
	{#if form}
		<form id="form" onsubmit={(event) => event.preventDefault()}>
			{@render fields()}
		</form>
	{:else}
		{@render fields()}
	{/if}
	{#if tall}<div style="height:1200px">Contenido largo</div>{/if}
{/snippet}
{#snippet action()}
	{#if pair}<div class="t-decide" id="pair"><button type="button" class="t-btn t-btn--secondary" id="other">Cambiar</button><button type="button" class="t-btn t-btn--primary" id="primary">Continuar</button></div>
	{:else}<button type="button" class="t-btn t-btn--primary t-btn--block" id="primary">Continuar</button>{/if}
{/snippet}
{#snippet textAction()}<button type="button" class="t-btn t-btn--text" id="text">Salir</button>{/snippet}
{#snippet foot()}<div class="t-minifoot" id="foot"><div class="fl"><a href="#a" id="foot-link">Términos</a><a href="#b">Privacidad</a></div></div>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text)">
	{#if secondary}
		<FlowScreen line={line as 'high' | 'mid' | 'short'} {back} {help} children={content} {action} {textAction} {foot} />
	{:else}
		<FlowScreen line={line as 'high' | 'mid' | 'short'} {back} {help} children={content} {action} {foot} />
	{/if}
</div>
