<script lang="ts" module>
	export const piece = {
		title: 'Empty state',
		board: '05 Surfaces',
		states: [
			'Con ícono y mensaje',
			'Con acción',
			'Sin resultados',
			'Sin conexión'
		],
		checks: {
			'Con ícono y mensaje': '.t-empty > .t-ico + h4 + p',
			'Con acción': '.t-empty .t-btn--primary',
			'Sin resultados': '.t-empty .t-btn--text',
			'Sin conexión': '.t-empty .t-btn--secondary'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Con ícono y mensaje"><div class="t-empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M200-80q-33 0-56.5-23.5T120-160v-451q-18-11-29-28.5T80-680v-120q0-33 23.5-56.5T160-880h640q33 0 56.5 23.5T880-800v120q0 23-11 40.5T840-611v451q0 33-23.5 56.5T760-80H200Zm0-520v440h560v-440H200Zm-40-80h640v-120H160v120Zm200 280h240v-80H360v80Zm120 20Z" /></svg><h4>Aún no tienes productos</h4><p>Cuando agregues el primero, aparecerá aquí.</p></div></State>
<State name="Con acción"><div class="t-empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M841-518v318q0 33-23.5 56.5T761-120H201q-33 0-56.5-23.5T121-200v-318q-23-21-35.5-54t-.5-72l42-136q8-26 28.5-43t47.5-17h556q27 0 47 16.5t29 43.5l42 136q12 39-.5 71T841-518Zm-272-42q27 0 41-18.5t11-41.5l-22-140h-78v148q0 21 14 36.5t34 15.5Zm-180 0q23 0 37.5-15.5T441-612v-148h-78l-22 140q-4 24 10.5 42t37.5 18Zm-178 0q18 0 31.5-13t16.5-33l22-154h-78l-40 134q-6 20 6.5 43t41.5 23Zm540 0q29 0 42-23t6-43l-42-134h-76l22 154q3 20 16.5 33t31.5 13ZM201-200h560v-282q-5 2-6.5 2H751q-27 0-47.5-9T663-518q-18 18-41 28t-49 10q-27 0-50.5-10T481-518q-17 18-39.5 28T393-480q-29 0-52.5-10T299-518q-21 21-41.5 29.5T211-480h-4.5q-2.5 0-5.5-2v282Zm560 0H201h560Z" /></svg><h4>Tu tienda está vacía</h4><p>Agrega tu primer producto para empezar a vender.</p><button type="button" class="t-btn t-btn--primary">Agregar producto</button></div></State>
<State name="Sin resultados"><div class="t-empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M784-120 532-372q-30 24-69 38t-83 14q-109 0-184.5-75.5T120-580q0-109 75.5-184.5T380-840q109 0 184.5 75.5T640-580q0 44-14 83t-38 69l252 252-56 56ZM380-400q75 0 127.5-52.5T560-580q0-75-52.5-127.5T380-760q-75 0-127.5 52.5T200-580q0 75 52.5 127.5T380-400Z" /></svg><h4>Sin resultados</h4><p>Prueba con otro nombre o quita los filtros.</p><button type="button" class="t-btn t-btn--text">Quitar filtros</button></div></State>
<State name="Sin conexión"><div class="t-empty"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M790-56 414-434q-47 11-87.5 33T254-346l-84-86q32-32 69-56t79-42l-90-90q-41 21-76.5 46.5T84-516L0-602q32-32 66.5-57.5T140-708l-84-84 56-56 736 736-58 56Zm-381-93.5Q380-179 380-220q0-42 29-71t71-29q42 0 71 29t29 71q0 41-29 70.5T480-120q-42 0-71-29.5ZM716-358l-29-29-29-29-144-144q81 8 151.5 41T790-432l-74 74Zm160-158q-77-77-178.5-120.5T480-680q-21 0-40.5 1.5T400-674L298-776q44-12 89.5-18t92.5-6q142 0 265 53t215 145l-84 86Z" /></svg><h4>Sin conexión</h4><p>Revisa tu internet e inténtalo de nuevo.</p><button type="button" class="t-btn t-btn--secondary">Reintentar</button></div></State>
