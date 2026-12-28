<script lang="ts">
	import { untrack } from 'svelte';
	import AvatarGroup from '../../../components/AvatarGroup/AvatarGroup.svelte';

	/** `given` is what the product passes to `AvatarGroup`, as JSON, over five people; `back` is what is behind it. */
	let { theme = 'light', given = '{}', back = 'var(--surface)' }: { theme?: string; given?: string; back?: string } = $props();
	const people = ['Ana Ruiz', 'Luis Mora', 'Eva Paz', 'Óscar Niño', 'Sara León'].map((name) => ({ name }));
	let props = $state(untrack(() => ({ people, label: 'Participan 5 personas', ...JSON.parse(given) })));
	/** The product changes what it passes: `change({ max: 2 })`. */
	$effect(() => {
		Object.assign(window, { change: (next: object) => Object.assign(props, next) });
	});
</script>

<div class="telar" data-theme={theme} style="background:{back};color:var(--text);min-height:100vh;padding:16px;box-sizing:border-box">
	<div id="alone"><AvatarGroup {...props} /></div>
	<div id="row" class="t-row" style="width:300px;box-sizing:border-box;margin-top:16px"><span>Un nombre largo de proyecto<small>Detalle breve</small></span><AvatarGroup {...props} /></div>
	<div id="line" class="t-row" style="width:300px;box-sizing:border-box;margin-top:16px"><span>Proyecto</span><AvatarGroup {...props} /></div>
</div>
