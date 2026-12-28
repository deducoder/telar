<script lang="ts">
	import AvatarGroup from '../../../../../components/AvatarGroup/AvatarGroup.svelte';

	const people = [{ name: 'Ana Ruiz', src: '/ana.jpg' }, { name: 'Luis Mora' }, { name: 'Eva Paz', src: '/eva.jpg' }, { name: 'Óscar Niño' }, { name: 'Sara León' }];
</script>

<div class="t-stack">
	<div class="t-row">
		<span>Elemento uno<small>Detalle breve</small></span>
		<AvatarGroup {people} size="small" label="Participan 5 personas" />
	</div>
	<div class="t-row">
		<span>Elemento dos<small>Detalle breve</small></span>
		<AvatarGroup people={people.slice(1, 3)} size="small" label="Participan Luis Mora y Eva Paz" />
	</div>
</div>
