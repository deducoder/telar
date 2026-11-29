<script lang="ts" module>
	export const piece = {
		title: 'Lazy image',
		board: '08 Images',
		states: [
			'1x1',
			'4x3',
			'16x9',
			'3x4',
			'No image',
			'Eager'
		],
		checks: {
			'1x1': 'img.t-img--1x1[loading="lazy"]',
			'4x3': 'img.t-img--4x3',
			'16x9': 'img.t-img--16x9',
			'3x4': 'img.t-img--3x4',
			'No image': '.t-img--1x1',
			'Eager': 'img.t-img--1x1:not([loading="lazy"])'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import LazyImage from '../../../../components/LazyImage/LazyImage.svelte';
</script>

<State name="1x1"><div style="width:160px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Elemento uno" ratio="1x1" /></div></State>
<State name="4x3"><div style="width:240px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Elemento uno" ratio="4x3" /></div></State>
<State name="16x9"><div style="width:300px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Elemento uno" ratio="16x9" /></div></State>
<State name="3x4"><div style="width:150px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Elemento uno" ratio="3x4" /></div></State>
<State name="No image"><div style="width:160px"><LazyImage alt="Elemento uno" ratio="1x1" /></div></State>
<State name="Eager"><div style="width:160px"><LazyImage src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 4 3'%3E%3Crect width='4' height='3' fill='%23d8b9a8'/%3E%3C/svg%3E" alt="Elemento uno" ratio="1x1" eager /></div></State>
