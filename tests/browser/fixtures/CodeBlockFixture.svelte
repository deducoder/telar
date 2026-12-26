<script lang="ts">
	let { theme = 'light', compact = false, copied = false }: { theme?: string; compact?: boolean | string; copied?: boolean | string } = $props();
	const on = (value: boolean | string) => value === true || value === 'true';
	const COPY = 'M360-240q-33 0-56.5-23.5T280-320v-480q0-33 23.500-56.500T360-880h360q33 0 56.500 23.500T800-800v480q0 33-23.500 56.500T720-240H360Zm0-80h360v-480H360v480ZM200-80q-33 0-56.500-23.500T120-160v-560h80v560h440v80H200Zm160-240v-480 480Z';
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);box-sizing:border-box;width:100vw;padding:16px">
	<div style="max-width:820px">
		<div class="t-codeblock" class:t-codeblock--compact={on(compact)} id="block">
			<div class="t-codeblock-head" id="head">
				<div class="t-codeblock-tabs" role="tablist">
					<button type="button" role="tab" id="svelte" aria-selected="true">Svelte</button>
					<button type="button" role="tab" id="html" aria-selected="false">HTML</button>
				</div>
				<div class="t-codeblock-title">
					<span class="t-codeblock-file" id="file">Vista.svelte</span>
					<span class="t-codeblock-kind" id="kind">Componente OptionGroup</span>
					{#if on(copied)}<span class="t-codeblock-copied" id="copied" role="status">Copiado</span>{/if}
				</div>
				<button type="button" class="t-iconbtn t-iconbtn--plain" id="copy" aria-label="Copiar código"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d={COPY} /></svg></button>
			</div>
			<pre id="pre" tabindex="0"><code><span class="ln"><i>1</i><span class="t-sx-p">&lt;</span><span class="t-sx-t">script</span><span class="t-sx-p">&gt;</span></span><span class="ln"><i>2</i>  <span class="t-sx-kw">import</span> OptionGroup <span class="t-sx-kw">from</span> <span class="t-sx-str">'@deducoder/telar/components/OptionGroup.svelte'</span><span class="t-sx-pun">;</span></span><span class="ln"><i>3</i><span class="t-sx-p">&lt;/</span><span class="t-sx-t">script</span><span class="t-sx-p">&gt;</span></span><span class="ln"><i>4</i><span class="t-sx-com">&lt;!-- Segmented: una opción a la vez, cambia la vista --&gt;</span></span><span class="ln"><i>5</i><span class="t-sx-p">&lt;</span><span class="t-sx-t">OptionGroup</span> <span class="t-sx-attr">label</span><span class="t-sx-pun">=</span><span class="t-sx-str">"Vista"</span> <span class="t-sx-attr">bind:value</span><span class="t-sx-pun">=</span><span class="t-sx-pun">{'{'}</span>vista<span class="t-sx-pun">{'}'}</span> <span class="t-sx-attr">options</span><span class="t-sx-pun">=</span><span class="t-sx-pun">{'{'}</span>opciones<span class="t-sx-pun">{'}'}</span> <span class="t-sx-attr">kind</span><span class="t-sx-pun">=</span><span class="t-sx-str">"segmented"</span> <span class="t-sx-p">/&gt;</span></span></code></pre>
		</div>
	</div>
</div>
