<script lang="ts">
	let { theme = 'light', long }: { theme?: string; long?: string } = $props();
	const WORD = 'Supercalifragilisticoespialidosoextraordinariamentelargo';
	const STATE = 'Esperando la confirmación del restaurante y del pago';
	const chevron = 'M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z';
	const dot = 'M480-320q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47Z';
	const name = $derived(long ? WORD : 'Pedido 7F3K');
	const state = $derived(long ? STATE : 'En pausa');
</script>

{#snippet ico()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={chevron} /></svg>{/snippet}
{#snippet other(text: string)}<span class="t-badge t-badge--success"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="6" /></svg><span>{text}</span></span>{/snippet}
{#snippet bare(text: string)}<span class="t-badge t-badge--warning">{text}</span>{/snippet}
{#snippet badge(text: string, tone: string)}<span class="t-badge {tone}"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={dot} /></svg>{text}</span>{/snippet}

<!-- Rows, data rows, lines and fields written by hand: what they hold fits, or, with `long`, a word wider than each or a status too long for it -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:16px">
	<!-- A long word in a name, in a second line or in a field -->
	<div id="one"><a class="t-row" href="#x"><span>{name}</span>{@render ico()}</a></div>
	<div id="two"><a class="t-row" href="#x"><span>{name}<small>{long ? WORD : 'Detalle'}</small></span>{@render ico()}</a></div>
	<div id="text"><a class="t-row" href="#x">{name}</a></div>
	<div id="photo"><div class="t-row"><span class="ph t-img"></span><span>{name}<small>{long ? WORD : 'Detalle'}</small></span></div></div>
	<div id="open"><div class="t-row t-row--open"><button type="button" class="t-row-open">{name}<small>{long ? WORD : 'Detalle'}</small></button></div></div>
	<div id="dl"><div class="t-group"><div class="t-dl"><a class="t-dl-row" href="#x"><span>{name}</span><span class="v">Activo</span>{@render ico()}</a></div></div></div>
	<div id="dl-two"><div class="t-group"><div class="t-dl"><button type="button" class="t-dl-row t-dl-row--2"><span><b>{name}</b><small>{long ? WORD + WORD : 'Detalle'}</small></span>{@render ico()}</button></div></div></div>
	<div id="label"><div class="t-field"><label class="t-label" for="a">{long ? WORD : 'Nombre'} <span class="t-label-opt">(opcional)</span></label><input class="t-input" id="a" /></div></div>
	<div id="label-row"><div class="t-field"><div class="t-label-row"><label class="t-label" for="b">{long ? WORD : 'Nombre'}</label><button type="button" class="t-btn t-btn--text">Ayuda</button></div><input class="t-input" id="b" /></div></div>
	<div id="count"><div class="t-field"><label class="t-label" for="c">Nombre</label><input class="t-input" id="c" /><div class="t-field-foot"><div role="status"><span class="t-help">{long ? WORD : 'Como aparece en tu carta'}</span></div><span class="t-help">0/200</span></div></div></div>
	<div id="error"><div class="t-field"><label class="t-label" for="d">Nombre</label><input class="t-input is-error" id="d" /><div class="t-field-foot"><div role="status"><span class="t-help t-help--error"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={dot} /></svg>{long ? WORD : 'Escribe el nombre'}</span></div></div></div></div>
	<div id="center"><div class="t-field"><span class="t-help t-help--center">{long ? WORD : 'Una foto clara'}</span></div></div>
	<div id="legend"><fieldset class="t-fieldset"><legend>{long ? WORD : 'Días'}</legend><p class="t-help">{long ? WORD : 'Elige uno'}</p></fieldset></div>
	<div id="rep"><div class="t-rep"><span class="t-help t-help--error">{long ? WORD : 'Falta el dato'}</span></div></div>

	<!-- A status at the end of a row, of a data row or of a line -->
	<div id="fill"><div class="t-row"><span>Pedido 7F3K</span>{@render badge(long ? STATE : 'Pendiente de pago', 't-badge--warning')}</div></div>
	<div id="fill-link"><a class="t-row" href="#x"><span>Pedido 7F3K<small>Hoy</small></span>{@render badge(long ? STATE : 'Pendiente de pago', 't-badge--warning')}{@render ico()}</a></div>
	<div id="plain"><div class="t-row"><span>Pedido 7F3K</span>{@render badge(long ? STATE : 'Pendiente de pago', 't-badge--plain t-badge--warning')}</div></div>
	<div id="dl-fill"><div class="t-group"><div class="t-dl"><a class="t-dl-row" href="#x"><span>Pedido 7F3K</span>{@render badge(long ? STATE : 'Pendiente de pago', 't-badge--warning')}{@render ico()}</a></div></div></div>
	<div id="dl-plain"><div class="t-group"><div class="t-dl"><a class="t-dl-row t-dl-row--2" href="#x"><span><b>Pedido 7F3K</b><small>Hoy</small></span>{@render badge(long ? STATE : 'Pendiente de pago', 't-badge--plain t-badge--warning')}{@render ico()}</a></div></div></div>
	<div id="line"><div class="t-group"><label class="t-line"><span>Pedido 7F3K</span>{@render badge(long ? STATE : 'Pendiente de pago', 't-badge--warning')}<input type="checkbox" class="t-check" /></label></div></div>

	<!-- A status in the second line -->
	<div id="small-fill"><div class="t-row"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--warning')}</small></span></div></div>
	<div id="small-plain"><div class="t-row"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--plain t-badge--warning')}</small></span></div></div>
	<div id="small-date"><div class="t-row"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--plain t-badge--warning')}<span>· 10:41</span></small></span></div></div>
	<div id="small-text"><div class="t-row"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--plain t-badge--warning')} · 10:41</small></span></div></div>
	<div id="small-word"><div class="t-row"><span>Pedido 7F3K<small>{@render badge(long ? WORD : 'En pausa', 't-badge--plain t-badge--warning')}</small></span></div></div>

	<!-- A date after a status of a second line, in its own span or written after it -->
	<div id="fill-date"><div class="t-row"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--warning')}<span>· 10:41</span></small></span></div></div>
	<div id="fill-text"><div class="t-row"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--warning')} · 10:41</small></span></div></div>
	<div id="bare-date"><div class="t-row"><span>Pedido 7F3K<small>{@render bare(state)}<span>· 10:41</span></small></span></div></div>
	<div id="bare-text"><div class="t-row"><span>Pedido 7F3K<small>{@render bare(state)} · 10:41</small></span></div></div>

	<!-- The second line of a data row and of a line, and a status at the side of a line or of a row that opens -->
	<div id="dl-small-date"><div class="t-group"><div class="t-dl"><a class="t-dl-row t-dl-row--2" href="#x"><span><b>Pedido 7F3K</b><small>{@render badge(state, 't-badge--plain t-badge--warning')}<span>· 10:41</span></small></span>{@render ico()}</a></div></div></div>
	<div id="dl-small-plain"><div class="t-group"><div class="t-dl"><a class="t-dl-row t-dl-row--2" href="#x"><span><b>Pedido 7F3K</b><small>{@render badge(state, 't-badge--plain t-badge--warning')}</small></span>{@render ico()}</a></div></div></div>
	<div id="dl-small-fill"><div class="t-group"><div class="t-dl"><a class="t-dl-row t-dl-row--2" href="#x"><span><b>Pedido 7F3K</b><small>{@render badge(state, 't-badge--warning')}</small></span>{@render ico()}</a></div></div></div>
	<div id="line-small-fill"><div class="t-group"><label class="t-line"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--warning')}<span>· 10:41</span></small></span><input type="checkbox" class="t-check" /></label></div></div>
	<div id="line-small-plain"><div class="t-group"><label class="t-line"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--plain t-badge--warning')}</small></span><input type="checkbox" class="t-check" /></label></div></div>
	<div id="line-plain"><div class="t-group"><label class="t-line"><span>Pedido 7F3K</span>{@render badge(long ? STATE : 'En pausa', 't-badge--plain t-badge--warning')}<input type="checkbox" class="t-check" /></label></div></div>
	<div id="open-fill"><div class="t-row t-row--open"><button type="button" class="t-row-open">Pedido 7F3K<small>Hoy</small></button>{@render badge(long ? STATE : 'En pausa', 't-badge--warning')}</div></div>

	<!-- A word wider than the row beside a long status -->
	<div id="word-fill"><div class="t-row"><span>{name}</span>{@render badge(long ? STATE : 'En pausa', 't-badge--warning')}</div></div>
	<div id="word-dl"><div class="t-group"><div class="t-dl"><a class="t-dl-row" href="#x"><span>{name}</span>{@render badge(long ? STATE : 'En pausa', 't-badge--warning')}</a></div></div></div>
	<div id="word-line"><div class="t-group"><label class="t-line"><span>{name}</span>{@render badge(long ? STATE : 'En pausa', 't-badge--warning')}<input type="checkbox" class="t-check" /></label></div></div>

	<!-- A status written with other elements inside, a value wider than its data row, a fixed row and the foot of a field with no name -->
	<div id="other"><div class="t-row"><span>Pedido 7F3K</span>{@render other('Pendiente de pago')}</div></div>
	<div id="other-small"><div class="t-row"><span>Pedido 7F3K<small>{@render other('En pausa')} · 10:41</small></span></div></div>
	<div id="value"><div class="t-group"><div class="t-dl"><a class="t-dl-row" href="#x"><span>Correo</span><span class="v">{long ? WORD : 'Activo'}</span>{@render ico()}</a></div></div></div>
	<div id="fixed"><div class="t-row t-row--fixed"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--plain t-badge--warning')}</small></span></div></div>
	<div id="foot"><div class="t-field-foot"><div role="status"><span class="t-help">{long ? WORD : 'Como aparece en tu carta'}</span></div></div></div>

	<!-- A value beside its name: with and without the arrow, in a data row of one line and of two, and both wider than the row -->
	{#each [['value-bare', 'Correo', false, false], ['value-two', 'Correo', true, true], ['value-two-bare', 'Correo', true, false], ['both', name, false, true], ['both-bare', name, false, false], ['both-two', name, true, true], ['both-two-bare', name, true, false]] as const as [id, label, two, arrow] (id)}
		<div {id}><div class="t-group"><div class="t-dl"><a class={['t-dl-row', two && 't-dl-row--2']} href="#x">{#if two}<span><b>{label}</b><small>Hoy</small></span>{:else}<span>{label}</span>{/if}<span class="v">{long ? WORD : 'Activo'}</span>{#if arrow}{@render ico()}{/if}</a></div></div></div>
	{/each}

	<!-- A fixed row with a date after its status, in its own span or written after it -->
	<div id="fixed-date"><div class="t-row t-row--fixed"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--plain t-badge--warning')}<span>· 10:41</span></small></span></div></div>
	<div id="fixed-text"><div class="t-row t-row--fixed"><span>Pedido 7F3K<small>{@render badge(state, 't-badge--plain t-badge--warning')} · 10:41</small></span></div></div>
</div>
