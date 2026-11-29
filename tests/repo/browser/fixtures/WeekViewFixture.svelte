<script lang="ts">
	import WeekView from '../../../../components/WeekView/WeekView.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
	const days = names.map((weekday, i) => ({
		key: weekday,
		weekday,
		date: String(23 + i),
		today: i === 0,
		off: i >= 5,
		now: i === 0 ? 11 * 60 + 45 : undefined,
		events: i === 0 ? [{ id: 'a', title: 'Event one', time: '10:00 to 11:00', start: 600, end: 660 }] : []
	}));
	const views = [
		{ value: 'day', label: 'Day' },
		{ value: 'week', label: 'Week' },
		{ value: 'month', label: 'Month' }
	];
	let view = $state('week');
</script>

<div class="telar" data-theme={theme} style="width:100vw;height:100vh;padding:24px;box-sizing:border-box;background:var(--surface)">
	<WeekView label="Week" {days} title="23 to 29 November" prevLabel="Previous" nextLabel="Next" todayLabel="Today" viewsLabel="Range" {views} bind:view />
</div>
