<script lang="ts">
	import CodeBlock from '../../../components/CodeBlock/CodeBlock.svelte';

	let { theme = 'light', compact = false, both = true }: { theme?: string; compact?: boolean | string; both?: boolean | string } = $props();
	const on = (value: boolean | string) => value === true || value === 'true';

	const svelte = `<script>
  import OptionGroup from '@deducoder/telar/components/OptionGroup.svelte';

  let vista = $state('dia');
<\/script>

<!-- Segmented: una opción a la vez, cambia la vista -->
<OptionGroup label="Vista" bind:value={vista} options={[{ value: 'dia', label: 'Día' }, { value: 'semana', label: 'Semana' }, { value: 'mes', label: 'Mes' }]} />`;
	const html = `<div class="t-seg" role="group" aria-label="Vista">
  <button type="button" aria-pressed="true">Día</button>
  <button type="button" aria-pressed="false">Semana</button>
</div>`;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);box-sizing:border-box;width:100vw;padding:16px">
	<div style="max-width:820px">
		<CodeBlock
			svelte={svelte}
			html={on(both) ? html : undefined}
			file="Vista.svelte"
			kind="Componente OptionGroup"
			label="Código de Vista.svelte"
			copyLabel="Copiar código"
			copiedLabel="Copiado"
			compact={on(compact)}
		/>
	</div>
</div>
