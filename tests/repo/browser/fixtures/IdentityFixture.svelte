<script lang="ts">
	import Identity from '../../../../components/Identity/Identity.svelte';
	import Upload from '../../../../components/Upload/Upload.svelte';

	let { theme = 'light', owner = '', long = '', bare = '', logo = '' }: { theme?: string; owner?: string; long?: string; bare?: string; logo?: string } = $props();
	const name = $derived(long ? 'N'.repeat(80) : 'Negocio uno');
	const photo = 'data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2740%27 height=%2740%27%3E%3Crect width=%2740%27 height=%2740%27 fill=%27%23888%27/%3E%3C/svg%3E';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:328px;padding:16px">
	{#if owner === '1'}
		<Identity name="Negocio uno" line="Una línea que lo describe" logo={logo === '1'}>
			{#snippet upload()}
				<Upload
					round
					image={photo}
					accept="image/*"
					emptyLabel="Subir foto"
					editLabel="Editar"
					editAriaLabel="Editar foto"
					chooseAnotherLabel="Elegir otra"
					removeLabel="Quitar"
					progressLabel="Subiendo"
					rejectedText="No se acepta"
				/>
			{/snippet}
		</Identity>
	{:else if bare === '1'}
		<Identity name="Negocio uno" line="Una línea que lo describe" />
	{:else}
		<Identity image={photo} alt="Foto de Negocio uno" logo={logo === '1'} {name} line={long ? 'L'.repeat(80) : 'Una línea que lo describe'} />
	{/if}
</div>
