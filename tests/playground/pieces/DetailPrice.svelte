<script lang="ts" module>
	export const piece = {
		title: 'DetailPrice',
		board: '09b Detail sheet',
		states: ['Alone', 'With discount', 'Narrow'],
		checks: {
			'Alone': '.t-detail-price > b:only-child',
			'With discount': '.t-detail-price > b + s + .t-badge--accent',
			'Narrow': '[data-narrow] > .t-detail-price'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
</script>

<State name="Alone"><p class="t-detail-price"><b>$17.60</b></p></State>
<State name="With discount"><p class="t-detail-price"><b>$17.60</b><s>$22.00</s><span class="t-badge t-badge--accent">−20%</span></p></State>
<State name="Narrow"><div data-narrow style="width:220px"><p class="t-detail-price"><b>$1,217.60</b><s>$1,522.00</s><span class="t-badge t-badge--accent">−20%</span></p></div></State>
