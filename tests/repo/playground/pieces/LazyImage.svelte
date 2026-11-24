<script lang="ts" module>
	export const piece = {
		title: 'Lazy image',
		board: '05 Surfaces',
		states: [
			'1x1',
			'4x3',
			'16x9',
			'3x4',
			'Sin imagen',
			'Inmediata'
		],
		checks: {
			'1x1': 'img.t-img--1x1[loading="lazy"]',
			'4x3': 'img.t-img--4x3',
			'16x9': 'img.t-img--16x9',
			'3x4': 'img.t-img--3x4',
			'Sin imagen': '.t-img--1x1',
			'Inmediata': 'img.t-img--1x1:not([loading="lazy"])'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import LazyImage from '../../../../components/LazyImage.svelte';
</script>

<State name="1x1"><div style="width:160px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Taza de barro" ratio="1x1" /></div></State>
<State name="4x3"><div style="width:240px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Taza de barro" ratio="4x3" /></div></State>
<State name="16x9"><div style="width:300px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Taza de barro" ratio="16x9" /></div></State>
<State name="3x4"><div style="width:150px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Taza de barro" ratio="3x4" /></div></State>
<State name="Sin imagen"><div style="width:160px"><LazyImage alt="Taza de barro" ratio="1x1" /></div></State>
<State name="Inmediata"><div style="width:160px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Taza de barro" ratio="1x1" eager /></div></State>
