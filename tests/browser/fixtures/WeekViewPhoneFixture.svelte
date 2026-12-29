<script lang="ts">
	import WeekView from '../../../components/WeekView/WeekView.svelte';

	// `alone`: with no views to choose, only the arrows, the title and «Hoy»
	let { theme = 'light', alone = '' }: { theme?: string; alone?: string } = $props();
	const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
	const views = [
		{ value: 'day', label: 'Day' },
		{ value: 'week', label: 'Week' },
		{ value: 'month', label: 'Month' }
	];
	let view = $state('week');
	const days = names.map((weekday, i) => ({
		key: weekday,
		weekday,
		date: String(23 + i),
		today: i === 1,
		off: i >= 5,
		now: i === 1 ? 11 * 60 + 45 : undefined,
		events: i === 1 ? [{ id: 'a', title: 'Event one', time: '10:00 to 11:00', start: 600, end: 660 }] : []
	}));
</script>

<!-- A phone page: 16 of margin on both sides, the week alone with no wrapper that scrolls -->
<div class="telar" data-theme={theme} style="width:100vw;padding:0 16px;box-sizing:border-box;background:var(--surface)">
	<WeekView label="Week" {days} startHour={9} endHour={17} title="23 a 29 de noviembre" prevLabel="Previous" nextLabel="Next" todayLabel={alone ? 'Hoy' : 'Today'} viewsLabel="Range" views={alone ? undefined : views} bind:view />
</div>
