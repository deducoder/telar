<script lang="ts">
	import { untrack } from 'svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	let { theme = 'light', error }: { theme?: string; error?: string } = $props();
	let wrong = $state(untrack(() => error));
	let mail = $state(false);
	let phone = $state(false);
</script>

<!-- The product gives the error or takes it away when the page hears `wrong` -->
<svelte:window onwrong={(event: CustomEvent<string | undefined>) => (wrong = event.detail)} />

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px">
	<div class="t-group">
		<Switch id="mail" label="Recibir avisos" detail="Por correo, una vez al día." error={wrong} bind:checked={mail} />
		<Switch id="phone" label="Recibir llamadas" detail="De lunes a viernes." bind:checked={phone} />
	</div>
</div>
