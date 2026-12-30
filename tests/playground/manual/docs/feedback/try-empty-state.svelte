<script lang="ts">
	let { icon = false, detail = false, action = false, ...props }: { icon?: boolean; detail?: boolean; action?: boolean; [prop: string]: any } = $props();
</script>

<div class="t-empty">
	{#if icon}<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m260-520 220-360 220 360H260ZM700-80q-75 0-127.5-52.5T520-260q0-75 52.5-127.5T700-440q75 0 127.5 52.5T880-260q0 75-52.5 127.5T700-80Zm-580-20v-320h320v320H120Zm580-60q42 0 71-29t29-71q0-42-29-71t-71-29q-42 0-71 29t-29 71q0 42 29 71t71 29Zm-500-20h160v-160H200v160Zm202-420h156l-78-126-78 126Zm78 0ZM360-340Zm340 80Z" /></svg>{/if}
	<h4>Aún no hay elementos</h4>
	{#if detail}<p>Cuando agregues uno, aparecerá aquí.</p>{/if}
	{#if action}<button class="t-btn t-btn--primary t-btn--icon"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-440H200v-80h240v-240h80v240h240v80H520v240h-80v-240Z" /></svg>Crear</button>{/if}
</div>
