<script lang="ts">
	import IconButton from '../../../../../components/IconButton/IconButton.svelte';

	let saving = $state(false);

	async function save() {
		saving = true;
		await new Promise((ready) => setTimeout(ready, 1500));
		saving = false;
	}
</script>

<IconButton label="Agregar a favoritos" variant="primary" busy={saving} onclick={save}>
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg>
</IconButton>
