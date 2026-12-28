<script lang="ts">
	import ChipGroup from '../../../../../components/ChipGroup/ChipGroup.svelte';
	import Chip from '../../../../../components/Chip/Chip.svelte';

	let open = $state(true);
	let near = $state(false);
	let liked = $state(false);
</script>

<ChipGroup label="Filtrar">
	<Chip label="Abierto" bind:pressed={open}>
		{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.500T197-197q-54-54-85.500-127T80-480q0-83 31.500-156T197-763q54-54 127-85.500T480-880q83 0 156 31.500T763-763q54 54 85.500 127T880-480q0 83-31.500 156T763-197q-54 54-127 85.500T480-80Zm0-400Zm0 320q133 0 226.500-93.500T800-480q0-133-93.500-226.500T480-800q-133 0-226.500 93.500T160-480q0 133 93.500 226.500T480-160Z" /></svg>{/snippet}
	</Chip>
	<Chip label="Cerca" bind:pressed={near}>
		{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M480-480q33 0 56.500-23.500T560-560q0-33-23.500-56.500T480-640q-33 0-56.500 23.500T400-560q0 33 23.500 56.500T480-480Zm0 294q122-112 181-203.500T720-552q0-109-69.500-178.500T480-800q-101 0-170.500 69.500T240-552q0 71 59 162.500T480-186Zm0 106Q319-217 239.500-334.500T160-552q0-150 96.500-239T480-880q127 0 223.500 89T800-552q0 100-79.500 217.500T480-80Zm0-480Z" /></svg>{/snippet}
	</Chip>
	<Chip label="Favoritos" bind:pressed={liked}>
		{#snippet start()}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m480-120-58-52q-101-91-167-157T150-447.500Q111-500 95.500-544T80-634q0-94 63-157t157-63q52 0 99 22t81 62q34-40 81-62t99-22q94 0 157 63t63 157q0 46-15.500 90T810-447.500Q771-395 705-329T538-172l-58 52Zm0-108q96-86 158-147.500t98-107q36-45.500 50-81t14-70.500q0-60-40-100t-100-40q-47 0-87 26.500T518-680h-76q-15-41-55-67.500T300-774q-60 0-100 40t-40 100q0 35 14 70.500t50 81q36 45.500 98 107T480-228Zm0-273Z" /></svg>{/snippet}
	</Chip>
</ChipGroup>
