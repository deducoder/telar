<script lang="ts" module>
	export const piece = {
		title: 'Identity',
		board: '08 Images',
		states: [
			'With photo',
			'Without line',
			'Without photo'
		],
		checks: {
			'With photo': '.t-ident > img.t-ident-img',
			'Without line': '.t-ident > h2:last-child',
			'Without photo': '.t-ident:not(:has(img)) > h2:first-child + p'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Identity from '../../../../components/Identity/Identity.svelte';
</script>

<State name="With photo"><Identity image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Crect width='1' height='1' fill='%23a9c4b0'/%3E%3C/svg%3E" alt="Foto del negocio" name="Negocio uno" line="Una línea que lo describe" /></State>
<State name="Without line"><Identity image="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1 1'%3E%3Crect width='1' height='1' fill='%23a9c4b0'/%3E%3C/svg%3E" alt="Foto del negocio" name="Negocio uno" /></State>
<State name="Without photo"><Identity name="Negocio uno" line="Una línea que lo describe" /></State>
