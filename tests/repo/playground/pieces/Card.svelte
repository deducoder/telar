<script lang="ts" module>
	export const piece = {
		title: 'Card',
		board: '05 Surfaces',
		states: [
			'Normal',
			'Anil',
			'Teja',
			'Encino',
			'Con foto',
			'Con foto, con hover',
			'Con foto, presionada'
		],
		checks: {
			'Normal': '.t-card:not([class*="t-card--"])',
			'Anil': '.t-card--anil',
			'Teja': '.t-card--teja',
			'Encino': '.t-card--encino',
			'Con foto': 'a.t-card--photo',
			'Con foto, con hover': 'a.t-card--photo.is-hover',
			'Con foto, presionada': 'a.t-card--photo.is-active'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Normal"><div class="t-card"><h4 style="margin:0;font:400 22px/28px var(--font-title)">Envíos a todo el país</h4><p style="margin:0;font:400 15px/22px var(--font-text);color:var(--text-muted)">Entregamos en 3 a 5 días hábiles.</p></div></State>
<State name="Anil"><div class="t-card t-card--anil"><h4 style="margin:0;font:400 22px/28px var(--font-title)">Primera compra</h4><p style="margin:0;font:400 15px/22px var(--font-text)">10 % de descuento con tu registro.</p></div></State>
<State name="Teja"><div class="t-card t-card--teja"><h4 style="margin:0;font:400 22px/28px var(--font-title)">Pedido especial</h4><p style="margin:0;font:400 15px/22px var(--font-text)">Avísanos con dos días de anticipación.</p></div></State>
<State name="Encino"><div class="t-card t-card--encino"><h4 style="margin:0;font:400 22px/28px var(--font-title)">Hecho a mano</h4><p style="margin:0;font:400 15px/22px var(--font-text)">Cada pieza es única.</p></div></State>
<State name="Con foto"><a class="t-card t-card--photo" href="#producto" style="width:180px"><span class="ph t-img"></span><h4 style="margin:12px 10px 0;font:400 17px/24px var(--font-title)">Taza de barro</h4></a></State>
<State name="Con foto, con hover"><a class="t-card t-card--photo is-hover" href="#producto" style="width:180px"><span class="ph t-img"></span><h4 style="margin:12px 10px 0;font:400 17px/24px var(--font-title)">Taza de barro</h4></a></State>
<State name="Con foto, presionada"><a class="t-card t-card--photo is-active" href="#producto" style="width:180px"><span class="ph t-img"></span><h4 style="margin:12px 10px 0;font:400 17px/24px var(--font-title)">Taza de barro</h4></a></State>
