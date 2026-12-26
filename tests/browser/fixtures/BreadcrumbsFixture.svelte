<script lang="ts">
	import Breadcrumbs from '../../../components/Breadcrumbs/Breadcrumbs.svelte';

	// `names` are the levels of the product and `at` the one of the page; `__go` opens another one, as a router does without loading the page
	let { theme = 'light', names = 'Inicio|Proyectos|2026|Jalisco|Contratos|Mural del centro|Pagos', at = '5', room = '900' }: { theme?: string; names?: string; at?: string; room?: string } = $props();

	// svelte-ignore state_referenced_locally
	let all = $state(names);
	// svelte-ignore state_referenced_locally
	let level = $state(Number(at));
	const items = $derived(all.split('|').slice(0, level).map((label, i) => ({ label, href: `#${i + 1}` })));
	(window as unknown as { __go: (next: number, other?: string) => void }).__go = (next, other = all) => {
		all = other;
		level = next;
	};
	// A level that is touched opens its page
	const open = (event: MouseEvent) => {
		const link = (event.target as Element).closest('a');
		if (!link) return;
		event.preventDefault();
		level = Number(link.getAttribute('href')!.slice(1));
	};
	const opens = (node: HTMLElement) => {
		node.addEventListener('click', open);
		return () => node.removeEventListener('click', open);
	};
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px 120px;box-sizing:border-box">
	<div id="room" style="width:{room}px" {@attach opens}><Breadcrumbs {items} label="Dónde estás" /></div>
</div>
