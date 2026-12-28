<script lang="ts">
	import '../shared/hold.js';
	import { initials } from './initials';

	interface Props {
		/** Whose it is: its initials come from here, and it is what a screen reader says. */
		name: string;
		/** The address of the photo. Without it, or if it does not load, the initials stay. */
		src?: string;
		/** 32 next to a text, 48 in a row or 120 at the head of a profile. */
		size?: 'small' | 'default' | 'large';
		/** `square` for what is not a person, as a team or a project. */
		shape?: 'circle' | 'square';
		/** Its name is already written next to it: a screen reader does not say it again. */
		decorative?: boolean;
	}

	let { name, src, size = 'default', shape = 'circle', decorative = false }: Props = $props();

	const PERSON = 'M480-480q-66 0-113-47t-47-113q0-66 47-113t113-47q66 0 113 47t47 113q0 66-47 113t-113 47ZM160-160v-112q0-34 17.5-62.5T224-378q62-31 126-46.5T480-440q66 0 130 15.5T736-378q29 15 46.5 43.5T800-272v112H160Z';

	const letters = $derived(initials(name));
	/** What it says; without a name there is nothing to say. */
	const said = $derived((!decorative && name.trim()) || undefined);

	/** What the last photo asked for has said. Before a script reads it, as in what the server draws, nothing hides it. */
	let photo = $state.raw<{ src: string; is: 'waiting' | 'there' | 'failed' }>();
	const now = $derived(photo?.src === src ? photo?.is : undefined);
	// One that failed is asked for again when it comes back after going away
	$effect.pre(() => {
		if (!src) photo = undefined;
	});

	function follow(src: string) {
		return (image: HTMLImageElement) => {
			let left = false;
			const tell = (is: 'waiting' | 'there' | 'failed') => () => {
				if (!left) photo = { src, is };
			};
			const [there, failed] = [tell('there'), tell('failed')];
			// One that ended before this ran, as in a page the server drew, tells nothing more; without a size it is asked, as not every one without it is broken
			if (image.complete && image.naturalWidth) there();
			else {
				tell('waiting')();
				if (image.complete) image.decode().then(there, failed);
			}
			image.addEventListener('load', there);
			image.addEventListener('error', failed);
			return () => {
				left = true;
				image.removeEventListener('load', there);
				image.removeEventListener('error', failed);
			};
		};
	}
</script>

<span class={['t-avatar', size !== 'default' && `t-avatar--${size}`, shape === 'square' && 't-avatar--square']} role={said && 'img'} aria-label={said} aria-hidden={said ? undefined : 'true'}>
	{#if letters}<span aria-hidden="true">{letters}</span>{:else}<svg viewBox="0 -960 960 960" aria-hidden="true"><path d={PERSON} /></svg>{/if}
	{#if src && now !== 'failed'}
		{#key src}<img class={[now === 'waiting' && 'is-waiting', now === 'there' && 'is-in']} {src} alt="" {@attach follow(src)} />{/key}
	{/if}
</span>
