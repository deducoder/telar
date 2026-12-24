<script lang="ts">
	import { STATUS_SYMBOLS, symbolMarkup, type Status } from '../../../components/shared/status';

	let { theme = 'light' }: { theme?: string } = $props();
	let gone = $state(false);
</script>

<!-- The parts of a field as Field draws them: its answers, what goes at its start and at its end, and what comes in and out -->
{#snippet symbol(status: Status, running = false)}<svg class={['t-ico', running && 't-ico--running']} viewBox={STATUS_SYMBOLS[status].viewBox} aria-hidden="true">{@html symbolMarkup(status)}</svg>{/snippet}

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px;display:flex;flex-direction:column;gap:20px">
	<div class="t-field" id="help">
		<label class="t-label" for="a">Apodo <span class="t-label-opt">(opcional)</span></label>
		<input id="a" class="t-input" value="Anita" maxlength="20" />
		<div class="t-field-foot"><div role="status"><span class="t-help">Lo ven los demás.</span></div><span class="t-help">5 de 20</span></div>
	</div>
	<div class="t-field" id="bare">
		<label class="t-label" for="b">Nombre</label>
		<input id="b" class="t-input" value="Ana" />
		<div class="t-field-foot"><div role="status"></div></div>
	</div>
	<div class="t-field" id="running">
		<label class="t-label" for="c">Código</label>
		<input id="c" class="t-input" value="MURAL10" />
		<div class="t-field-foot"><div role="status"><span class="t-help t-help--info">{@render symbol('running', true)}Revisando el código…</span></div></div>
	</div>
	<div class="t-field" id="done">
		<label class="t-label" for="d">Código</label>
		<input id="d" class="t-input is-ok" value="MURAL10" />
		<div class="t-field-foot"><div role="status"><span class="t-help t-help--success">{@render symbol('done')}Tienes 10 % de descuento.</span></div></div>
	</div>
	<div class="t-affix t-affix--fit" id="money" style="--pre:10px"><span class="pre" style="width:10px">$</span><input class="t-input" value="80.00" aria-label="Monto" /></div>
	<div class="t-affix t-affix--fit" id="phone" style="--pre:30px"><span class="pre" style="width:30px">+52</span><input class="t-input" value="55 1234 5678" aria-label="Teléfono" /></div>
	<div class="t-affix t-affix--fit" id="usd" style="--pre:10px;--suf:34px"><span class="pre">$</span><input class="t-input" value="80.00" aria-label="Transferencia" /><span class="suf" style="width:34px">USD</span></div>
	<div class="t-affix t-affix--fit" id="plain"><input class="t-input" value="Ana" aria-label="Nombre" /></div>
	<div class="t-range" id="range">
		<div class="t-affix t-affix--fit" style="--pre:10px"><span class="pre" style="width:10px">$</span><input class="t-input" value="80" aria-label="Desde" /></div>
		<span>a</span>
		<div class="t-affix t-affix--fit" style="--pre:30px"><span class="pre" style="width:30px">+52</span><input class="t-input" value="55" aria-label="Hasta" /></div>
	</div>
	<div class="t-affix t-affix--end">
		<input id="search" class="t-input" type="search" value="mural" aria-label="Buscar" />
		<button type="button" id="clear" class={['t-fieldbtn', gone && 'is-out']} aria-label="Borrar">{@render symbol('failed')}</button>
	</div>
	<span class="t-swap" id="swap" style="align-self:flex-start">
		<svg class={['t-ico', gone && 'is-out']} viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg>
		<svg class={['t-ico', !gone && 'is-out']} viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-440v-80h560v80H200Z" /></svg>
	</span>
	<span class="t-swap t-swap--text" id="words" style="align-self:flex-start">
		<span class={[gone && 'is-out']}>Copiar</span>
		<span class={[!gone && 'is-out']}>No se copió</span>
	</span>
	<button type="button" id="change" class="t-btn" onclick={() => (gone = !gone)}>Cambiar</button>
</div>
