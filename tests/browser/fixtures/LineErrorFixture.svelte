<script lang="ts">
	import { STATUS_SYMBOLS, symbolMarkup } from '../../../components/shared/status';
	let { theme = 'light' }: { theme?: string } = $props();
</script>

{#snippet error(id: string, on: boolean)}
	<span class="t-line-error" class:is-on={on} {id}><span><svg class="t-ico" viewBox={STATUS_SYMBOLS.failed.viewBox} aria-hidden="true">{@html symbolMarkup('failed')}</svg><span>No se guardó.</span></span></span>
{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<div class="t-group">
		<label class="t-line" id="plain"><span>Avisos<small>Por correo.</small></span><input type="checkbox" role="switch" class="t-switch" /></label>
		<label class="t-line" id="closed"><span>Avisos<small>Por correo.</small>{@render error('closed-error', false)}</span><input type="checkbox" role="switch" class="t-switch" /></label>
		<label class="t-line" id="open"><span>Avisos<small>Por correo.</small>{@render error('open-error', true)}</span><input type="checkbox" role="switch" class="t-switch" /></label>
	</div>
</div>
