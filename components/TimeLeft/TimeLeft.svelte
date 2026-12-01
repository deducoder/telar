<script lang="ts">
	import '../shared/hold.js';
	interface Props {
		/** Whole minutes left, kept up to date by the product. Zero or less means it expired. */
		minutes: number;
		/** The minutes at or below which the badge becomes a warning. It is the product's, not Telar's. */
		warnAt: number;
		/** The text beside the clock, for example "12 min". */
		label: (minutes: number) => string;
		/** What screen readers hear once, when the warning begins. Defaults to `label`. */
		announce?: (minutes: number) => string;
		/** The text of the muted badge once the time ran out. */
		expiredLabel: string;
	}

	let { minutes, warnAt, label, announce, expiredLabel }: Props = $props();

	const CLOCK =
		'm612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z';

	const expired = $derived(minutes <= 0);
	const warning = $derived(!expired && minutes <= warnAt);

	// The warning is said once, in a region of its own: the badge changes every minute and must not be read each time.
	let said = $state('');
	let fired = false;
	$effect(() => {
		if (warning) {
			if (!fired) {
				fired = true;
				said = (announce ?? label)(minutes);
			}
		} else {
			fired = false;
			said = '';
		}
	});
</script>

{#if expired}
	<span class="t-badge t-badge--muted">{expiredLabel}</span>
{:else}
	<span class={warning ? 't-badge t-badge--warning' : 't-badge'} role="timer">
		<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={CLOCK} /></svg>
		{label(minutes)}
	</span>
	<span
		role="status"
		style="position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0"
		>{said}</span
	>
{/if}
