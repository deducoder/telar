<script lang="ts">
	import Days from '../../../../components/Days/Days.svelte';

	let { theme = 'light', selected = '1,3', width = '328' }: { theme?: string; selected?: string; width?: string } = $props();
	let value = $state(selected ? selected.split(',').map(Number) : []);
	const days = ['Lu:Lunes', 'Ma:Martes', 'Mi:Miércoles', 'Ju:Jueves', 'Vi:Viernes', 'Sá:Sábado', 'Do:Domingo'].map((text) => {
		const [short, name] = text.split(':');
		return { short, name };
	});
	const words = {
		none: 'Ningún día',
		all: 'Todos los días',
		range: (from: string, to: string) => `de ${from} a ${to}`,
		join: (parts: string[]) => (parts.length < 2 ? parts[0] : `${parts.slice(0, -1).join(', ')} y ${parts[parts.length - 1]}`)
	};
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:{width}px">
	<Days bind:value label="Cuándo" {days} {words} />
</div>
