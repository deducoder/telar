<script lang="ts">
	import WeekView from '../../../../../components/WeekView/WeekView.svelte';

	let { view = 'semana', ...props }: { view?: string; [prop: string]: any } = $props();
</script>

<div style="overflow-x:auto">
	<div style="display:flex;flex-direction:column;gap:16px;min-width:560px">
		<WeekView bind:view {...props} />
	</div>
</div>
