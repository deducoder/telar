<script lang="ts">
	import { slug } from './contents';
	import { releases } from './releases';
	import { address } from './routes';

	/** The last versions in a line of time: when each one came out and what it brings. Its title opens it in Changes, which has every detail. */
	const changes = address('foundations/changes');
	// The version in development has the section `Unreleased` in the changelog
	const section = (version: string, date?: string) => `${changes}#${slug(date ? `v${version}` : 'Unreleased')}`;
	const written = new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
</script>

<div class="releases">
	<ol data-releases>
		{#each releases as { version, date, title, summary } (version)}
			<li>
				{#if date}<time class="small" data-when datetime={date}>{written.format(new Date(date))}</time>{:else}<span class="small" data-when>Por publicar</span>{/if}
				<div>
					<span class="small" data-version>v{version}</span>
					<a class="t-link t-link--inline" href={section(version, date)}>{title}</a>
					<p>{summary}</p>
				</div>
			</li>
		{/each}
	</ol>
	<a class="t-link" href={changes}>Ver todas las versiones</a>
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
		top: 7px;
		left: calc(var(--at) - 3px);
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: var(--text-muted);
	}
	li > div {
		padding-left: 24px;
	}
	.small {
		display: block;
		font: 400 13px/20px var(--font-text);
		color: var(--text-muted);
	}
	li a {
		font-weight: 500;
		/* Touched in 44 without taking more room */
		padding-block: 12px;
	}
	p {
		margin: 4px 0 0;
		font: 400 15px/22px var(--font-text);
		color: var(--text-muted);
	}
	.releases > a {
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
		.releases > a {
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
