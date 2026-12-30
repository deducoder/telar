<script lang="ts">
	import Select from '../../../../components/Select/Select.svelte';
	import { useTheme } from '../../theme.svelte';
	import { attemptOf, type LoadedAttempt } from '../documents';
	import { address } from '../routes';
	import { apart } from './apart';
	import Drawn from './Drawn.svelte';
	import HeldPiece from './HeldPiece.svelte';
	import { families, pieces, statesOf } from './pieces';
	import { stateNames } from './states';

	const theme = useTheme();
	const options = families.flatMap((family) => Object.entries(family.pieces).map(([value, piece]) => ({ value, label: piece.name, group: family.name })));
	let wanted = $state<string | null>(options[0].value);
	/** The piece on the page: the one before stays until the file of the new one arrives. */
	let shown = $state.raw<{ key: string; loaded?: LoadedAttempt }>();

	$effect(() => {
		const key = wanted!;
		const { file } = pieces[key];
		let late = false;
		void (file ? attemptOf(file) : Promise.resolve(undefined)).then((loaded) => {
			if (!late) shown = { key, loaded };
		});
		return () => (late = true);
	});
	const piece = $derived(shown && pieces[shown.key]);
	const drawn = $derived(shown && statesOf(pieces[shown.key], shown.loaded?.attempt.states));
	const differs = $derived(shown ? apart.filter((one) => one.pieces.includes(shown!.key)) : []);
</script>

<div class="choose">
	<Select label="Pieza" {options} bind:value={wanted} />
	{#if piece}<a class="t-link" href={address(piece.path, theme.view)}>Ver su página</a>{/if}
</div>
{#if shown && piece && drawn}
	{#key shown.key}
		<ul class="states" class:wide={piece.wide} data-piece={shown.key} aria-label="{piece.name} en cada estado">
			{#each stateNames as name (name)}
				{@const fixed = drawn.has[name]}
				<li data-state={name} class:none={!fixed}>
					<b>{name}</b>
					<div class="place">
						{#if fixed}
							<HeldPiece component={shown.loaded?.component ?? Drawn} control={drawn.control} held={fixed.held} props={{ ...(shown.loaded ? {} : { piece: shown.key }), ...drawn.props, ...fixed.props }} />
						{:else}<span>No aplica</span>{/if}
					</div>
				</li>
			{/each}
		</ul>
	{/key}
	{#if differs.length}
		<div class="differs" data-differs>
			<b>Qué cambia y por qué</b>
			{#each differs as one (one.title)}<p>{one.what} <span>{one.why}</span></p>{/each}
		</div>
	{/if}
{/if}

<style>
	.choose {
		display: flex;
		flex-wrap: wrap;
		align-items: end;
		gap: 12px 24px;
	}
	.choose > :global(.t-field) {
		flex: 0 1 320px;
		min-width: 0;
	}
	.choose .t-link {
		min-height: 48px;
		display: inline-flex;
		align-items: center;
	}
	.states {
		list-style: none;
		margin: 16px 0 0;
		padding: 0;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 144px), 1fr));
		gap: 8px;
	}
	.states.wide {
		grid-template-columns: repeat(auto-fill, minmax(min(100%, 240px), 1fr));
	}
	li {
		display: flex;
		flex-direction: column;
		gap: 8px;
		min-width: 0;
		padding: 12px;
		border-radius: var(--radius-block);
		box-shadow: inset 0 0 0 1px var(--line);
		font: 400 13px/18px var(--font-text);
	}
	li b {
		font: 500 14px/20px var(--font-text);
	}
	.place {
		flex: 1;
		display: grid;
		align-items: center;
		justify-items: center;
		min-height: 72px;
		min-width: 0;
	}
	.none {
		color: var(--text-muted);
	}
	/* In one column, what does not apply takes one line */
	@media (max-width: 599px) {
		.wide .none {
			flex-direction: row;
			align-items: center;
			justify-content: space-between;
		}
		.wide .none .place {
			flex: none;
			min-height: 0;
		}
	}
	.differs {
		margin-top: 12px;
		padding: 16px;
		border-radius: var(--radius-block);
		background: var(--surface-alt);
		font: 400 15px/22px var(--font-text);
	}
	.differs b {
		font-weight: 500;
	}
	.differs p {
		margin: 4px 0 0;
	}
	.differs span {
		color: var(--text-muted);
	}
</style>
