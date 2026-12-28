<script lang="ts" module>
	export const piece = {
		title: 'Avatar',
		board: 'Avatar',
		states: [
			'Photo',
			'Initials',
			'One word',
			'No letters',
			'Square',
			'Square photo',
			'In a row'
		],
		checks: {
			'Photo': '.t-avatar>img.is-in',
			'Initials': '.t-avatar>span',
			'One word': '.t-avatar>span',
			'No letters': '.t-avatar>svg',
			'Square': '.t-avatar--square>span',
			'Square photo': '.t-avatar--square>img.is-in',
			'In a row': '.t-row>.t-avatar[aria-hidden]'
		}
	};
</script>

<script lang="ts">
	import State from '../State.svelte';
	import Avatar from '../../../components/Avatar/Avatar.svelte';
</script>

<State name="Photo"><div class="line"><Avatar name="Ana Ruiz" src="/ana.jpg" size="small" /><Avatar name="Ana Ruiz" src="/ana.jpg" /><Avatar name="Ana Ruiz" src="/ana.jpg" size="large" /></div></State>
<State name="Initials"><div class="line"><Avatar name="Luis Mora" size="small" /><Avatar name="Luis Mora" /><Avatar name="Luis Mora" size="large" /></div></State>
<State name="One word"><div class="line"><Avatar name="Mariana" size="small" /><Avatar name="Mariana" /><Avatar name="Mariana" size="large" /></div></State>
<State name="No letters"><div class="line"><Avatar name="55 1234 5678" size="small" /><Avatar name="55 1234 5678" /><Avatar name="55 1234 5678" size="large" /></div></State>
<State name="Square"><div class="line"><Avatar name="Equipo Norte" shape="square" size="small" /><Avatar name="Equipo Norte" shape="square" /><Avatar name="Equipo Norte" shape="square" size="large" /></div></State>
<State name="Square photo"><div class="line"><Avatar name="Equipo Norte" shape="square" src="/eva.jpg" size="small" /><Avatar name="Equipo Norte" shape="square" src="/eva.jpg" /><Avatar name="Equipo Norte" shape="square" src="/eva.jpg" size="large" /></div></State>
<State name="In a row"><div class="t-stack"><div class="t-row"><Avatar name="Ana Ruiz" src="/ana.jpg" decorative /><span>Ana Ruiz<small>Detalle breve</small></span></div><div class="t-row"><Avatar name="Luis Mora" size="small" decorative /><span>Luis Mora</span></div></div></State>

<style>
	.line {
		display: flex;
		align-items: center;
		gap: 16px;
	}
</style>
