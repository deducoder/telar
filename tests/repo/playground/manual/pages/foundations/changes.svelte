<script module lang="ts">
	export const page = { title: 'Changes', group: 'Foundations', family: 'Contrato', order: 17 };
</script>

<script lang="ts">
	import log from '../../../../../../CHANGELOG.md?raw';
	import { inline, parseChangelog } from '../../changelog';
	import FoundationPage from '../../foundations/FoundationPage.svelte';

	// The page is CHANGELOG.md as it is when the manual is built: nothing here is written by hand
	const { intro, versions } = parseChangelog(log);
</script>

{#snippet line(text: string)}
	{#each inline(text) as piece, at (at)}{#if 'code' in piece}<code>{piece.code}</code>{:else if piece.href}<a class="t-link" href={piece.href}>{piece.text}</a>{:else}{piece.text}{/if}{/each}
{/snippet}

<FoundationPage lede="Qué cambia en cada versión de Telar y qué revisar en un producto antes de subir.">
	<div class="changelog" data-changelog>
		<div class="intro">
			{#each intro as paragraph (paragraph)}
				<p>{@render line(paragraph)}</p>
			{/each}
		</div>
		{#each versions as version (version.title)}
			<section>
				<h2>{version.title}</h2>
				{#each version.lists as list (list.title)}
					<!-- An h4, so the lists that repeat in each version stay out of "On this page" -->
					<h4>{list.title}</h4>
					<ul class="items">
						{#each list.items as item (item.text)}
							<li>
								{@render line(item.text)}
								{#if item.details.length}
									<ul class="details">
										{#each item.details as detail (detail)}
											<li>{@render line(detail)}</li>
										{/each}
									</ul>
								{/if}
							</li>
						{/each}
					</ul>
				{/each}
			</section>
		{/each}
	</div>
</FoundationPage>

<style>
	/* Only the arrangement of Telar tokens: each change on its own tile, with what is told of it under it */
	.changelog {
		display: grid;
		gap: 48px;
		min-width: 0;
		overflow-wrap: anywhere;
		font: 400 15px/24px var(--font-text);
	}
	.intro p {
		margin: 0 0 12px;
		max-width: 720px;
	}
	section {
		min-width: 0;
	}
	h4 {
		margin: 24px 0 8px;
		font: 400 19px/26px var(--font-title);
	}
	.items {
		display: grid;
		gap: 8px;
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.items > li {
		min-width: 0;
		max-width: 720px;
		padding: 12px 16px;
		border-radius: var(--radius-card);
		background: var(--surface-alt);
	}
	.details {
		display: grid;
		gap: 4px;
		margin: 8px 0 0;
		padding: 0;
		list-style: none;
		color: var(--text-muted);
	}
</style>
