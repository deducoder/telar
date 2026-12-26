<script lang="ts">
	import '../shared/hold.js';
	import { deprecated } from '../shared/deprecated';
	interface Image {
		light: string;
		dark: string;
	}

	interface Props {
		/** Where Google's "save" link goes; the product builds it. */
		href: string;
		/** The text of Google's button in the active language: it is the accessible name. */
		label: string;
		/** Google's official button images per language, light and dark. Telar ships none. */
		images: Record<string, Image>;
		/** The active language, a key of `images`; the first one passed is used when it is missing. */
		language: string;
		/** The product turns the function off (for example, until Google verifies it): nothing renders. */
		enabled?: boolean;
		/** The product's choice for the menu of this link when it is held: `menu` or `none`. Without it, telar.css decides. */
		hold?: 'menu' | 'none';
	}

	let { href, label, images, language, enabled = true, hold }: Props = $props();

	deprecated({ component: 'WalletButton', name: 'WalletButton', removedIn: '0.16.0' });

	let wrap = $state<HTMLElement>();
	let theme = $state<'light' | 'dark'>('light');

	const image = $derived(images[language] ?? Object.values(images)[0]);

	// The theme is the one of the nearest ancestor that carries data-theme, and it is followed when it changes.
	$effect(() => {
		const root = wrap?.closest('[data-theme]');
		if (!root) return;
		const read = () => (theme = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');
		read();
		const observer = new MutationObserver(read);
		observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
		return () => observer.disconnect();
	});
</script>

{#if enabled && image}
	<div bind:this={wrap} class="t-wallet">
		<a {href} data-hold={hold}><img src={image[theme]} alt={label} /></a>
	</div>
{/if}
