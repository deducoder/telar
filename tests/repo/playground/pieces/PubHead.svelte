<script lang="ts" module>
	export const piece = {
		title: 'Public page header',
		board: '06 Navigation',
		states: [
			'With language and history',
			'Language only'
		],
		checks: {
			'With language and history': '.t-pubhead > a.t-iconbtn[href="#idioma"] + a.t-iconbtn[href="#historial"]',
			'Language only': '.t-pubhead > a.t-iconbtn[href="#idioma"]:only-child'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import PubHead from '../../../../components/PubHead/PubHead.svelte';
</script>

<State name="With language and history"><PubHead langLabel="Idioma" historyLabel="Historial" langHref="#idioma" historyHref="#historial" /></State>
<State name="Language only"><PubHead langLabel="Idioma" historyLabel="Historial" langHref="#idioma" /></State>
