<script lang="ts" module>
	export const piece = {
		title: 'Public page header',
		board: '06 Page',
		states: [
			'Con idioma e historial',
			'Solo idioma'
		],
		checks: {
			'Con idioma e historial': '.t-pubhead > a.t-iconbtn[href="#idioma"] + a.t-iconbtn[href="#historial"]',
			'Solo idioma': '.t-pubhead > a.t-iconbtn[href="#idioma"]:only-child'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import PubHead from '../../../../components/PubHead.svelte';
</script>

<State name="Con idioma e historial"><PubHead langLabel="Idioma" historyLabel="Mis pedidos" langHref="#idioma" historyHref="#historial" /></State>
<State name="Solo idioma"><PubHead langLabel="Idioma" historyLabel="Mis pedidos" langHref="#idioma" /></State>
