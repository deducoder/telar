<script lang="ts" module>
	export const piece = {
		title: 'Code block',
		board: '10 Docs',
		states: [
			'Default',
			'Compact',
			'Svelte only',
			'Copied'
		],
		checks: {
			'Default': '.t-codeblock:not(.t-codeblock--compact) > .t-codeblock-head > .t-codeblock-tabs[role="tablist"] + .t-codeblock-title > .t-codeblock-file',
			'Compact': '.t-codeblock.t-codeblock--compact pre .ln > i',
			'Svelte only': '.t-codeblock:not(:has([role="tablist"])) pre[role="region"]',
			'Copied': '.t-codeblock-copied[role="status"]'
		},
		opens: {
			'Copied': '[aria-label="Copiar código"]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import CodeBlock from '../../../components/CodeBlock/CodeBlock.svelte';

	const svelte = `<script>
  import OptionGroup from '@deducoder/telar/components/OptionGroup.svelte';

  let vista = $state('dia');
<\/script>

<!-- Segmented: una opción a la vez, cambia la vista -->
<OptionGroup
  label="Vista"
  bind:value={vista}
  options={[
    { value: 'dia', label: 'Día' },
    { value: 'semana', label: 'Semana' },
    { value: 'mes', label: 'Mes' }
  ]}
/>`;
	const html = `<div class="t-seg" role="group" aria-label="Vista">
  <button type="button" aria-pressed="true">Día</button>
  <button type="button" aria-pressed="false">Semana</button>
  <button type="button" aria-pressed="false">Mes</button>
</div>`;
</script>

<State name="Default"><CodeBlock {svelte} {html} file="Vista.svelte" kind="Componente OptionGroup" label="Código de Vista.svelte" copyLabel="Copiar código" copiedLabel="Copiado" /></State>
<State name="Compact"><div style="max-width:358px"><CodeBlock compact {svelte} {html} file="Vista.svelte" kind="Componente OptionGroup" label="Código de Vista.svelte" copyLabel="Copiar código" copiedLabel="Copiado" /></div></State>
<State name="Svelte only"><CodeBlock {svelte} file="Vista.svelte" kind="Solo clases" label="Código de Vista.svelte" copyLabel="Copiar código" copiedLabel="Copiado" /></State>
<State name="Copied"><CodeBlock {svelte} {html} file="Vista.svelte" kind="Componente OptionGroup" label="Código de Vista.svelte" copyLabel="Copiar código" copiedLabel="Copiado" /></State>
