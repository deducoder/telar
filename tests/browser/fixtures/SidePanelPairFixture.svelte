<script lang="ts">
	import SideNav from '../../../components/SideNav/SideNav.svelte';
	import SidePanel from '../../../components/SidePanel/SidePanel.svelte';

	// Two panels of which a person sees one: `swap` closes one and opens the other in the same change, `shut` closes both and `twice` opens
	// and closes the first one at once.
	const account = { href: '#d', label: 'Tu cuenta', icon: 'M200-200h560v-560H200v560Z' };
	let one = $state(false);
	let two = $state(true);
</script>

<SideNav label="Principal" name="Nombre" plan="Plan" groups={[]} {account} collapseLabel="Plegar el menú" expandLabel="Abrir el menú" />
<button type="button" id="swap" onclick={() => ([one, two] = [!one, !two])}>Cambiar</button>
<button type="button" id="shut" onclick={() => ([one, two] = [false, false])}>Cerrar todo</button>
<button type="button" id="twice" onclick={() => { one = !one; one = !one; }}>Dos veces</button>
<SidePanel bind:open={one} label="Uno">Uno</SidePanel>
<SidePanel bind:open={two} label="Dos">Dos</SidePanel>
