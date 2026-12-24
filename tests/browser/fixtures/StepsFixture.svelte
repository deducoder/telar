<script lang="ts">
	import Steps from '../../../components/Steps/Steps.svelte';
	import type { Status } from '../../../components/shared/status';

	let { theme = 'light', layout = 'vertical', statuses = 'done,running,waiting,waiting', names = 'Recibido|Revisión|Firma|Entrega', details = '' }: { theme?: string; layout?: 'vertical' | 'horizontal' | 'compact'; statuses?: string; names?: string; details?: string } = $props();

	// svelte-ignore state_referenced_locally
	let now = $state(statuses);
	// svelte-ignore state_referenced_locally
	let said = $state(details);
	// No statuses is a process with no steps yet, as while its data loads
	const steps = $derived((now ? now.split(',') : []).map((status, i) => ({ name: names.split('|')[i], detail: said.split('|')[i] || undefined, status: status as Status })));
	let turn = $state(0);
	// Mounts another one, as a page that opens with the process at that point
	(window as unknown as { __mount: (next: string) => void }).__mount = (next) => {
		now = next;
		turn++;
	};
	// The test moves the process on, as a product does
	(window as unknown as { __go: (next: string, detail?: string) => void }).__go = (next, detail = said) => {
		now = next;
		said = detail;
	};
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div id="piece">{#key turn}<Steps {steps} {layout} />{/key}</div>
</div>
