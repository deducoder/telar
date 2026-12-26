<script lang="ts">
	let { theme = 'light' }: { theme?: string } = $props();
	const names = ['Campeche', 'Ciudad de México', 'Comitán', 'Guadalajara', 'San Cristóbal de las Casas, a un lado de la carretera internacional', 'San Juan Chamula', 'San Luis Potosí'];
</script>

<!-- The list of a field with more names than it shows, one of them longer than it, and the one that says that there is none -->
<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);min-height:100vh;padding:16px">
	<div class="t-autocomplete" id="field" style="width:200px">
		<div class="t-affix"><input class="t-input" aria-label="Ciudad" /></div>
		<div class="t-menu-wrap t-menu-wrap--start" style="top:60px;left:0">
			<span class="t-menu-shadow"></span>
			<div class="t-menu" style="width:200px">
				<span class="t-menu-fill"></span>
				<div class="t-autocomplete-list" role="listbox" aria-label="Ciudad" tabindex="-1">
					{#each names as name, at (name)}
						<button type="button" role="option" tabindex="-1" aria-selected={at === 0}><span><mark>{name.slice(0, 2)}</mark>{name.slice(2)}</span></button>
					{/each}
				</div>
			</div>
		</div>
	</div>
	<div class="t-autocomplete" style="width:200px;margin-top:300px">
		<div class="t-menu" id="none"><p class="t-autocomplete-none">No hay ciudades con «xyz».</p></div>
	</div>
	<!-- What was typed is one word longer than the list -->
	<div class="t-autocomplete" style="width:200px;margin-top:16px">
		<div class="t-menu" id="none-long"><p class="t-autocomplete-none">No hay ciudades con «{'x'.repeat(60)}».</p></div>
	</div>
</div>
