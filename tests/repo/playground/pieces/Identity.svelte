<script lang="ts" module>
	export const piece = {
		title: 'Identity',
		board: '05 Surfaces',
		states: [
			'Con foto',
			'Sin línea',
			'Sin foto'
		],
		checks: {
			'Con foto': '.t-ident > img.t-ident-img',
			'Sin línea': '.t-ident > h2:last-child',
			'Sin foto': '.t-ident > h2 + p'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Identity from '../../../../components/Identity.svelte';
</script>

<State name="Con foto"><Identity image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Crect width='1' height='1' fill='%23a9c4b0'/%3E%3C/svg%3E" alt="Foto de la tienda" name="Cerámica La Ceiba" line="Hecho a mano en Oaxaca" /></State>
<State name="Sin línea"><Identity image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Crect width='1' height='1' fill='%23a9c4b0'/%3E%3C/svg%3E" alt="Foto de la tienda" name="Cerámica La Ceiba" /></State>
<State name="Sin foto"><Identity name="Cerámica La Ceiba" line="Hecho a mano en Oaxaca" /></State>
