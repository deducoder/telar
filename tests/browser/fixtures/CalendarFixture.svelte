<script lang="ts">
	import Calendar from '../../../components/Calendar/Calendar.svelte';

	let { theme = 'light', value = '2026-12-05' }: { theme?: string; value?: string } = $props();
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div class="t-cal"><Calendar {value} locale="es-MX" yearsLabel="Elegir año" prevLabel={() => 'Antes'} nextLabel={() => 'Después'} /></div>
</div>
