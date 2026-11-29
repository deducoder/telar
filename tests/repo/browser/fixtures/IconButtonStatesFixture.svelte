<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const VARIANTS = {
		base: '',
		plain: 't-iconbtn--plain',
		'plain-danger': 't-iconbtn--plain t-iconbtn--danger',
		danger: 't-iconbtn--danger',
		solid: 't-iconbtn--solid',
		float: 't-iconbtn--float',
		primary: 't-iconbtn--primary'
	};
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);width:360px;padding:16px;display:flex;flex-wrap:wrap;gap:16px">
	<button type="button" id="text" class="t-btn t-btn--secondary">Text</button>
	<button type="button" id="text-primary-off" class="t-btn t-btn--primary" disabled>Off</button>
	{#each Object.entries(VARIANTS) as [name, modifier] (name)}
		<button type="button" id={name} class="t-iconbtn {modifier}" aria-label={name}>+</button>
		<button type="button" id="{name}-off" class="t-iconbtn {modifier}" aria-label="{name} off" disabled>+</button>
		<button type="button" id="{name}-offc" class="t-iconbtn {modifier} is-disabled" aria-label="{name} off by class">+</button>
		<button type="button" id="{name}-busy" class="t-iconbtn {modifier} is-busy" aria-label="{name} busy">+</button>
	{/each}
</div>
