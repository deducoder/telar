<script lang="ts" module>
	export const piece = {
		title: 'Week view',
		board: '09 Desktop',
		states: [
			'Week',
			'With bar'
		],
		checks: {
			'Week': '.t-week[role="group"] > .t-week-head > [aria-current="true"]',
			'With bar': '.t-toolbar > .t-iconbtn[aria-label="Semana siguiente"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import WeekView from '../../../../components/WeekView/WeekView.svelte';
</script>

<State name="Week"><div style="width:100%;overflow-x:auto"><WeekView label="Agenda de la semana" days={[{ key: 'lu', weekday: 'Lu', date: '23', events: [{ id: '1', title: 'Elemento uno', time: '10:00 a 11:00', start: 600, end: 660 }] }, { key: 'ma', weekday: 'Ma', date: '24', today: true, now: 690, events: [{ id: '2', title: 'Elemento dos', time: '11:00 a 12:30', start: 660, end: 750 },{ id: '3', title: 'Elemento tres', time: '15:00 a 16:00', start: 900, end: 960 }] }, { key: 'mi', weekday: 'Mi', date: '25', events: [] }, { key: 'ju', weekday: 'Ju', date: '26', events: [{ id: '4', title: 'Elemento cuatro', time: '09:00 a 10:00', start: 540, end: 600 }] }, { key: 'vi', weekday: 'Vi', date: '27', events: [] }, { key: 'sa', weekday: 'Sá', date: '28', off: true, events: [] }, { key: 'do', weekday: 'Do', date: '29', off: true, events: [] }]} startHour={9} endHour={17} /></div></State>
<State name="With bar"><div style="width:100%;overflow-x:auto"><WeekView label="Agenda de la semana" days={[{ key: 'lu', weekday: 'Lu', date: '23', events: [{ id: '1', title: 'Elemento uno', time: '10:00 a 11:00', start: 600, end: 660 }] }, { key: 'ma', weekday: 'Ma', date: '24', today: true, now: 690, events: [{ id: '2', title: 'Elemento dos', time: '11:00 a 12:30', start: 660, end: 750 },{ id: '3', title: 'Elemento tres', time: '15:00 a 16:00', start: 900, end: 960 }] }, { key: 'mi', weekday: 'Mi', date: '25', events: [] }, { key: 'ju', weekday: 'Ju', date: '26', events: [{ id: '4', title: 'Elemento cuatro', time: '09:00 a 10:00', start: 540, end: 600 }] }, { key: 'vi', weekday: 'Vi', date: '27', events: [] }, { key: 'sa', weekday: 'Sá', date: '28', off: true, events: [] }, { key: 'do', weekday: 'Do', date: '29', off: true, events: [] }]} startHour={9} endHour={17} title="23 a 29 de noviembre" prevLabel="Semana anterior" nextLabel="Semana siguiente" todayLabel="Hoy" /></div></State>
