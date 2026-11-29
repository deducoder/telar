<script lang="ts">
	import Scanner from '../../../../components/Scanner/Scanner.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const w = window as unknown as { __closed: boolean };
	w.__closed = false;
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);height:100vh">
	<Scanner
		closeLabel="Close"
		torchLabel="Flashlight"
		hint="Point at the QR code"
		typeLabel="Type the code"
		deniedTitle="No camera access"
		deniedText="Allow the camera or type the code."
		onclose={() => (w.__closed = true)}
	/>
</div>
