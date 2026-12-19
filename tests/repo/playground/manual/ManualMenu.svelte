<script lang="ts">
	import Contents, { type ContentsItem } from '../../../../components/Contents/Contents.svelte';
	import { pages, type ManualPage } from './pages';
	import { address, families, home } from './routes';

	interface Props {
		/** The page that is open; none when the address names a page that does not exist. */
		current?: ManualPage;
		view?: 'light' | 'dark';
		/** Where it is drawn: `menu`, beside the page of a desktop, or `behind`, behind the page of a phone. */
		class: 'menu' | 'behind';
	}

	let { current, view, class: place }: Props = $props();

	type Section = keyof typeof families;
	const link = (one: ManualPage) => ({ title: one.title, href: address(one.path, view) });
	// Start on its own, then Foundations and Components, each with its pages under the label of their family
	const items = $derived<ContentsItem[]>([
		link(pages.find((one) => one.path === home)!),
		...(Object.keys(families) as Section[]).map((section) => ({
			title: section,
			groups: families[section].map((family) => ({ label: family, pages: pages.filter((one) => one.group === section && one.family === family).map(link) }))
		}))
	]);
</script>

<!-- The list of contents of Telar: beside the page of a desktop, in the column of the grid of the frame, which scrolls; behind the page
     of a phone, in the drawer, which scrolls. The list has no box: it lies on the ground of the page, or on the ground behind it -->
<div class={place}>
	<Contents label="Documentación" {items} current={current ? address(current.path, view) : undefined} />
</div>

