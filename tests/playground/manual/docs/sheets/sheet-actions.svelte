<script lang="ts">
	import Button from '../../../../../components/Button/Button.svelte';
	import Dialog from '../../../../../components/Dialog/Dialog.svelte';
	import Sheet from '../../../../../components/Sheet/Sheet.svelte';

	let open = $state(false);
	let asking = $state(false);
	let answer = $state('');

	const actions = [
		{ name: 'Duplicar', icon: 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.5-56.5T360-880h360q33 0 56.5 23.5T800-800v480q0 33-23.5 56.5T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.5-23.5T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z' },
		{ name: 'Compartir', icon: 'M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h120v80H240v400h480v-400H600v-80h120q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm200-240v-447l-64 64-56-57 160-160 160 160-56 57-64-64v447h-80Z' }
	];
	function choose(name: string) {
		answer = `Elegiste ${name}.`;
		open = false;
	}
</script>

<div style="display:flex;flex-direction:column;align-items:center;gap:12px">
	<Button variant="secondary" onclick={() => (open = true)}>Ver acciones</Button>
	<span role="status">{answer}</span>
</div>
<Sheet bind:open label="Acciones de Elemento uno">
	{#snippet header()}
		<div class="head">
			<h2>Elemento uno</h2>
			<button type="button" class="t-iconbtn t-iconbtn--plain" aria-label="Cerrar" onclick={() => (open = false)}>
				<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m256-200-56-56 224-224-224-224 56-56 224 224 224-224 56 56-224 224 224 224-56 56-224-224-224 224Z" /></svg>
			</button>
		</div>
	{/snippet}
	<ul>
		{#each actions as { name, icon } (name)}
			<li>
				<button type="button" class="row" onclick={() => choose(name)}>
					<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={icon} /></svg>
					{name}
				</button>
			</li>
		{/each}
	</ul>
	{#snippet footer()}<Button block variant="text" danger onclick={() => (asking = true)}>Eliminar</Button>{/snippet}
</Sheet>
<Dialog bind:open={asking} role="alertdialog" label="¿Eliminar este elemento?">
	{#snippet header()}<h2>¿Eliminar este elemento?</h2>{/snippet}
	<p>No se puede deshacer.</p>
	{#snippet footer()}
		<div class="t-decide">
			<Button variant="text" data-initial onclick={() => (asking = false)}>Cancelar</Button>
			<Button variant="destructive" onclick={() => ((asking = false), choose('Eliminar'))}>Eliminar</Button>
		</div>
	{/snippet}
</Dialog>

<style>
	.head{ display:flex;align-items:center;gap:4px}
	.head h2{ flex:1;min-width:0}
	.head .t-iconbtn{ margin-block:-8px}
	ul{ margin:0;padding:0;list-style:none}
	p{ margin:0}
	.row{ display:flex;align-items:center;gap:16px;width:100%;min-height:52px;padding:0;border:0;border-radius:var(--radius-photo);background:none;color:var(--text);font:inherit;text-align:start}
	.row .t-ico{ color:var(--text-muted)}
	.row:active{ background:color-mix(in srgb,var(--text) 12%,transparent)}
	.row:focus-visible{ outline:1.5px solid var(--line-strong);outline-offset:-2px}
</style>
