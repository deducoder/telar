<script lang="ts">
	import { STATUS_SYMBOLS, symbolMarkup, type Status } from '../../../components/shared/status';

	// Each help twice: with a link inside, and with the same words and no link. Both have to read the same
	let { theme = 'light' }: { theme?: string } = $props();
</script>

{#snippet symbol(status: Status)}<svg class={['t-ico', status === 'running' && 't-ico--running']} viewBox={STATUS_SYMBOLS[status].viewBox} aria-hidden="true">{@html symbolMarkup(status)}</svg>{/snippet}
{#snippet words(link: boolean)}Lee cómo cuidamos tus datos en el {#if link}<a class="t-link t-link--inline" href="#aviso">aviso de privacidad</a>{:else}aviso de privacidad{/if}, y escríbenos si algo no queda claro.{/snippet}
{#snippet few(link: boolean)}Lee el {#if link}<a class="t-link t-link--inline" href="#aviso">aviso</a>{:else}aviso{/if}.{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:296px;padding:16px;display:flex;flex-direction:column;gap:12px">
	{#each [true, false] as link (link)}
		<div data-link={link} style="display:contents">
			<p class="t-help" data-help="text" style="margin:0">{@render words(link)}</p>
			<p class="t-help" data-help="wrapped" style="margin:0"><span>{@render words(link)}</span></p>
			<p class="t-help t-help--error" data-help="icon" style="margin:0">{@render symbol('failed')}{@render words(link)}</p>
			<p class="t-help t-help--error" data-help="icon wrapped" style="margin:0">{@render symbol('failed')}<span>{@render words(link)}</span></p>
			<p class="t-help t-help--error" data-help="icon short" style="margin:0">{@render symbol('failed')}{@render few(link)}</p>
			<span class="t-help t-help--center" data-help="center">{@render words(link)}</span>
			<span class="t-help t-help--error t-help--center" data-help="center icon">{@render symbol('failed')}{@render words(link)}</span>
			<div class="t-field">
				<label class="t-label">Correo <input class="t-input" /></label>
				<div class="t-field-foot"><div role="status"><span class="t-help t-help--info" data-help="field running">{@render symbol('running')}{@render words(link)}</span></div><span class="t-help">5 de 20</span></div>
			</div>
			<div class="t-btn-reason"><button type="button" class="t-btn" disabled>Eliminar</button><span class="t-help" data-help="reason">{@render words(link)}</span></div>
			<div class="t-btn-reason"><button type="button" class="t-btn" disabled>Eliminar</button><span class="t-help" data-help="reason icon">{@render symbol('failed')}{@render words(link)}</span></div>
			<div class="t-btn-reason"><button type="button" class="t-btn" disabled>Eliminar</button><span class="t-help" data-help="reason icon short">{@render symbol('failed')}{@render few(link)}</span></div>
			<div class="t-rep"><input class="t-input" aria-label="Paso" /><span class="t-help t-help--error" data-help="list">{@render symbol('failed')}{@render words(link)}</span></div>
			<section class="t-section"><h4>Datos</h4><p class="t-help" data-help="section">{@render words(link)}</p></section>
			<fieldset class="t-fieldset"><legend>Avisos</legend><p class="t-help" data-help="fieldset">{@render words(link)}</p></fieldset>
		</div>
	{/each}
</div>
