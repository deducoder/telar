<script lang="ts">
	import Days from '../../../../../components/Days/Days.svelte';

	const week = [
		{ short: 'Lu', name: 'Lunes' },
		{ short: 'Ma', name: 'Martes' },
		{ short: 'Mi', name: 'Miércoles' },
		{ short: 'Ju', name: 'Jueves' },
		{ short: 'Vi', name: 'Viernes' },
		{ short: 'Sá', name: 'Sábado' },
		{ short: 'Do', name: 'Domingo' }
	];
	const phrases = {
		none: 'Ningún día',
		all: 'Todos los días',
		range: (from: string, to: string) => `de ${from} a ${to}`,
		join: (parts: string[]) => new Intl.ListFormat('es').format(parts)
	};
	const weekInEnglish = [
		{ short: 'Mo', name: 'Monday' },
		{ short: 'Tu', name: 'Tuesday' },
		{ short: 'We', name: 'Wednesday' },
		{ short: 'Th', name: 'Thursday' },
		{ short: 'Fr', name: 'Friday' },
		{ short: 'Sa', name: 'Saturday' },
		{ short: 'Su', name: 'Sunday' }
	];
	const phrasesInEnglish = {
		none: 'No days',
		all: 'Every day',
		range: (from: string, to: string) => `${from} to ${to}`,
		join: (parts: string[]) => new Intl.ListFormat('en').format(parts)
	};
	let { value = [], english = false, ...props }: { value?: number[]; english?: boolean; [prop: string]: any } = $props();
</script>

{#if english}
	<Days label="When" days={weekInEnglish} words={phrasesInEnglish} {...props} bind:value />
{:else}
	<Days label="Cuándo" days={week} words={phrases} {...props} bind:value />
{/if}
