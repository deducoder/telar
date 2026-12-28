<script lang="ts" module>
	export const piece = {
		title: 'AvatarGroup',
		board: 'Avatar',
		states: [
			'Default',
			'Small',
			'Everyone',
			'Many',
			'In a row'
		],
		checks: {
			'Default': '.t-avatars>.t-avatar:last-child',
			'Small': '.t-avatars--small',
			'Everyone': '.t-avatars>.t-avatar:nth-child(5)',
			'Many': '.t-avatars',
			'In a row': '.t-row>.t-avatars'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import AvatarGroup from '../../../components/AvatarGroup/AvatarGroup.svelte';

	const people = [{ name: 'Ana Ruiz', src: '/ana.jpg' }, { name: 'Luis Mora' }, { name: 'Eva Paz', src: '/eva.jpg' }, { name: 'Óscar Niño' }, { name: 'Sara León' }];
</script>

<State name="Default"><div><AvatarGroup {people} label="Participan 5 personas" /></div></State>
<State name="Small"><div><AvatarGroup {people} size="small" label="Participan 5 personas" /></div></State>
<State name="Everyone"><div><AvatarGroup {people} max={5} label="Participan 5 personas" /></div></State>
<State name="Many"><div><AvatarGroup people={Array.from({ length: 120 }, () => people[1])} label="Participan 120 personas" /></div></State>
<State name="In a row"><div class="t-row"><span>Elemento uno<small>Detalle breve</small></span><AvatarGroup {people} size="small" label="Participan 5 personas" /></div></State>
