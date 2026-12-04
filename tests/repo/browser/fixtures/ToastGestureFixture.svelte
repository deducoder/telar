<script lang="ts">
	import Toast from '../../../../components/Toast/Toast.svelte';
	import Sheet from '../../../../components/Sheet/Sheet.svelte';

	// `undo` is '1' for a toast with Deshacer; `tone` is ok, info or error. Nothing shows until #show is pressed, so a test can
	// put its own clock in the page first.
	let { theme = 'light', undo = '1', tone = 'info', tall = '0', keep = '0', frame = '0', sheet = '0' }: { theme?: string; undo?: string; tone?: string; tall?: string; keep?: string; frame?: string; sheet?: string } = $props();
	// With `sheet` a sheet is open under the toast.
	let open = $state(sheet === '1');

	interface Message {
		id: number;
		tone: 'ok' | 'info' | 'error';
		text: string;
		undoLabel?: string;
		onundo?: () => void;
	}

	const log = ((window as unknown as { __toast: { dismissed: number[]; undone: number } }).__toast = { dismissed: [], undone: 0 });
	let toast = $state<Message | null>(null);
	let count = 0;

	function show() {
		count++;
		toast = {
			id: count,
			tone: tone as Message['tone'],
			text: 'Pasó a Sección dos',
			...(undo === '1' ? { undoLabel: 'Deshacer', onundo: () => log.undone++ } : {})
		};
	}
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<!-- A transformed box holds what is fixed inside it, as the frame of the playground does. -->
	<div style={frame === '1' ? 'position:relative;margin:200px 16px 0;height:300px;transform:translateZ(0);overflow:hidden;border:1px solid var(--line)' : 'display:contents'}>
	<Toast
		{toast}
		ondismiss={(id) => {
			log.dismissed.push(id as number);
			// With `keep` the page hears of the dismissal and does nothing with it.
			if (keep !== '1') toast = null;
		}}
	/>
	</div>
	<button type="button" id="show" class="t-link" style="margin-top:160px" onclick={show}>Mostrar</button>
	{#if tall === '1'}<div style="height:3000px"></div>{/if}
	{#if sheet === '1'}<Sheet bind:open title="Elemento" closeLabel="Cerrar"><p>Detalle breve.</p></Sheet>{/if}
</div>
