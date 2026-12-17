<script lang="ts" module>
	export const piece = {
		title: 'DetailPrice',
		board: '09b Detail sheet',
		states: ['Alone'],
		checks: {
			'Alone': '.t-detail-price > b:only-child'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Alone"><p class="t-detail-price"><b>$17.60</b></p></State>
