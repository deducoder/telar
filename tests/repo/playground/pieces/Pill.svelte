<script lang="ts" module>
	export const piece = {
		title: 'Pill',
		board: '02 Selection',
		states: ['Normal', 'Activa', 'Con hover', 'Apagada']
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Normal"><button type="button" class="t-pill" aria-pressed="false">Bebidas</button></State>
<State name="Activa"><button type="button" class="t-pill" aria-pressed="true">Platillos</button></State>
<State name="Con hover"><button type="button" class="t-pill is-hover" aria-pressed="false">Postres</button></State>
<State name="Apagada"><button type="button" class="t-pill" aria-pressed="false" disabled>Sin existencias</button></State>
