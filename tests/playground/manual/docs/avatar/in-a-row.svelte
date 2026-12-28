<script lang="ts">
	import Avatar from '../../../../../components/Avatar/Avatar.svelte';
	import Badge from '../../../../../components/Badge/Badge.svelte';
</script>

<div class="t-stack">
	<div class="t-row">
		<Avatar name="Ana Ruiz" src="/ana.jpg" decorative />
		<span>Ana Ruiz<small>Administración</small></span>
	</div>
	<div class="t-row">
		<Avatar name="Luis Mora" decorative />
		<span>Luis Mora<small>Diseño</small></span>
		<Badge status="paused" label="En pausa" />
	</div>
</div>
