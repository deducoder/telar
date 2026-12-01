<script lang="ts" module>
	export const piece = {
		title: 'Card',
		board: '05 Surfaces',
		states: [
			'Default',
			'Anil',
			'Teja',
			'Encino',
			'With photo',
			'With photo, hover',
			'With photo, pressed',
			'Compact with fields'
		],
		checks: {
			'Default': '.t-card:not([class*="t-card--"])',
			'Anil': '.t-card--anil',
			'Teja': '.t-card--teja',
			'Encino': '.t-card--encino',
			'With photo': 'a.t-card--photo',
			'With photo, hover': 'a.t-card--photo.is-hover',
			'With photo, pressed': 'a.t-card--photo.is-active',
			'Compact with fields': '.t-card--compact > .t-card-head + .t-field'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Default"><div class="t-card"><h4 style="margin:0;font:400 22px/28px var(--font-title)">Elemento</h4><p style="margin:0;font:400 15px/22px var(--font-text);color:var(--text-muted)">Detalle breve del elemento.</p></div></State>
<State name="Anil"><div class="t-card t-card--anil"><h4 style="margin:0;font:400 22px/28px var(--font-title)">Elemento uno</h4><p style="margin:0;font:400 15px/22px var(--font-text)">Detalle breve del elemento.</p></div></State>
<State name="Teja"><div class="t-card t-card--teja"><h4 style="margin:0;font:400 22px/28px var(--font-title)">Elemento dos</h4><p style="margin:0;font:400 15px/22px var(--font-text)">Detalle breve del elemento.</p></div></State>
<State name="Encino"><div class="t-card t-card--encino"><h4 style="margin:0;font:400 22px/28px var(--font-title)">Elemento tres</h4><p style="margin:0;font:400 15px/22px var(--font-text)">Detalle breve del elemento.</p></div></State>
<State name="With photo"><a class="t-card t-card--photo" href="#elemento" style="width:180px"><span class="ph t-img"></span><h4 style="margin:12px 10px 0;font:400 17px/24px var(--font-title)">Elemento uno</h4></a></State>
<State name="With photo, hover"><a class="t-card t-card--photo is-hover" href="#elemento" style="width:180px"><span class="ph t-img"></span><h4 style="margin:12px 10px 0;font:400 17px/24px var(--font-title)">Elemento uno</h4></a></State>
<State name="With photo, pressed"><a class="t-card t-card--photo is-active" href="#elemento" style="width:180px"><span class="ph t-img"></span><h4 style="margin:12px 10px 0;font:400 17px/24px var(--font-title)">Elemento uno</h4></a></State>
<State name="Compact with fields"><div class="t-card t-card--compact" style="width:320px"><div class="t-card-head"><div><h4>Contacto 1</h4></div></div><div class="t-field"><label class="t-label" for="c-name">Nombre</label><input id="c-name" class="t-input" placeholder="Elemento uno" /></div><div class="t-field"><label class="t-label" for="c-phone">Teléfono</label><input id="c-phone" class="t-input" inputmode="tel" placeholder="000 000 0000" /></div></div></State>
