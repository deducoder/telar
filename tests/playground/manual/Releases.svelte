<script lang="ts">
	import { slug } from './contents';
	import ReleaseDate from './ReleaseDate.svelte';
	import Link from '../../../components/Link/Link.svelte';
	import { dates, releases } from './releases';
	import { address } from './routes';

	/** The last versions in a line of time: when each one came out and what it brings. Its title opens it in Changes, which has every detail. */
	const changes = address('foundations/changes');
	// The version in development has the section `Unreleased` in the changelog
	const section = (title: string) => `${changes}#${slug(dates[title] ? title : 'Unreleased')}`;
</script>

<div class="releases">
	<ol data-releases>
		{#each releases as { version, title, summary } (version)}
			<li>
				<ReleaseDate version="v{version}" />
				<div>
					<span data-version>v{version}</span>
					<Link inline href={section(`v${version}`)}>{title}</Link>
					<p>{summary}</p>
				</div>
			</li>
		{/each}
	</ol>
	<Link href={changes}>Ver todas las versiones</Link>
</div>

<style>
	/* Only the arrangement of Telar tokens: the date, the line with a dot in each version and what the version brings */
	.releases {
		container-type: inline-size;
		max-width: 720px;
	}
	ol {
		--at: 112px;
		list-style: none;
		margin: 16px 0 0;
		padding: 0;
	}
	li {
		position: relative;
		display: grid;
		grid-template-columns: var(--at) minmax(0, 1fr);
		padding-bottom: 32px;
	}
	/* The line starts in the dot of the first version and ends with the last one */
	li::before {
		content: '';
		position: absolute;
		top: 0;
		bottom: 0;
		left: var(--at);
		width: 1px;
		background: var(--line);
	}
	li:first-child::before {
		top: 10px;
	}
	li::after {
		content: '';
		position: absolute;
		top: 6px;
		left: calc(var(--at) - 3px);
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--text-muted);
	}
	li > div {
		padding-left: 24px;
	}
	[data-version] {
		display: block;
		font: 400 13px/18px var(--font-text);
		color: var(--text-muted);
	}
	li :global(a) {
		font-weight: 500;
		/* Touched in 44 without taking more room */
		padding-block: 12px;
	}
	p {
		margin: 4px 0 0;
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
	.releases > :global(a) {
		margin-left: 136px;
	}
	@container (max-width: 480px) {
		ol {
			--at: 3px;
		}
		li {
			display: block;
			padding-left: 24px;
		}
		li > div {
			padding-left: 0;
		}
		.releases > :global(a) {
			margin-left: 24px;
		}
	}
	@media (forced-colors: active) {
		li::before,
		li::after {
			background: CanvasText;
		}
	}
</style>
