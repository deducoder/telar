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
			'Compact with fields',
			'Controls inside a card'
		],
		checks: {
			'Default': '.t-card:not([class*="t-card--"])',
			'Anil': '.t-card--anil',
			'Teja': '.t-card--teja',
			'Encino': '.t-card--encino',
			'With photo': 'a.t-card--photo',
			'With photo, hover': 'a.t-card--photo.is-hover',
			'With photo, pressed': 'a.t-card--photo.is-active',
			'Compact with fields': '.t-card--compact > .t-card-head + .t-field',
			'Controls inside a card': '.t-card[data-veil] > .t-input'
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
<State name="Controls inside a card"><div class="t-card" data-veil style="width:320px"><input class="t-input" aria-label="Nombre" placeholder="Elemento uno" /><div style="display:flex;gap:8px"><button type="button" class="t-pill">Todos</button><button type="button" class="t-pill" aria-pressed="true">Activos</button></div><div class="t-seg" role="group" aria-label="Vista"><button type="button" aria-pressed="true">Día</button><button type="button" aria-pressed="false">Semana</button></div><div class="t-stepper"><button type="button" aria-label="Menos">−</button><output>1</output><button type="button" aria-label="Más">+</button></div><div class="t-days" role="group" aria-label="Días"><button type="button" aria-pressed="true">L</button><button type="button" aria-pressed="false">M</button><button type="button" aria-pressed="false">M</button></div><span class="t-badge" style="align-self:flex-start">Nuevo</span><button type="button" class="t-iconbtn" aria-label="Agregar"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg></button><div class="t-meters"><div class="t-meter"><span><span>Fotos</span><span>3 de 10</span></span><span class="track"><i style="width:30%"></i></span></div></div></div></State>
