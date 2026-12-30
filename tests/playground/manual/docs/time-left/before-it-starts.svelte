<script lang="ts">
	import Badge from '../../../../../components/Badge/Badge.svelte';
	import TimeLeft from '../../../../../components/TimeLeft/TimeLeft.svelte';
</script>

<div style="display:flex;flex-wrap:wrap;justify-content:center;gap:8px">
	<TimeLeft minutes={25} warnAt={15} label={(minutes) => `Quedan ${minutes} min`} expiredLabel="Terminó" />
	<Badge status="scheduled" label="Empieza a las 18:00" />
</div>
