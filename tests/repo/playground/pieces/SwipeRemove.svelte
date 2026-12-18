<script lang="ts" module>
	export const piece = {
		title: 'Swipe to remove',
		board: '04b Line items',
		states: ['At rest', 'Ran out'],
		checks: {
			'At rest': '.t-li-cards > .t-swipe > button.t-swipe-act[aria-label] + .t-swipe-card > .t-li',
			'Ran out': '.t-li-cards > .t-swipe > .t-swipe-card > .t-li.is-off'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import SwipeRemove from '../../../../components/SwipeRemove/SwipeRemove.svelte';
</script>

<State name="At rest">
	<div class="t-li-cards">
		<SwipeRemove removeName="Quitar Elemento uno">
			<div class="t-li"><span class="t-li-t"><span><i>2 ×</i> Elemento uno</span></span><span class="t-li-p">$120</span></div>
		</SwipeRemove>
	</div>
</State>
<State name="Ran out">
	<div class="t-li-cards">
		<SwipeRemove removeName="Quitar Elemento dos">
			<div class="t-li is-off"><span class="t-li-t"><span>Elemento dos</span></span><span class="t-li-p">$18</span></div>
		</SwipeRemove>
	</div>
</State>
