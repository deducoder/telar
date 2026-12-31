<script lang="ts">
	let { begins = 'lock', detail = false, ...props }: { begins?: string; detail?: boolean; [prop: string]: any } = $props();
</script>

<a class="t-row t-row--locked" href="#plan">
	{#if begins === 'lock'}
		<i class="t-lock"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M240-80q-33 0-56.5-23.5T160-160v-400q0-33 23.5-56.5T240-640h40v-80q0-83 58.5-141.5T480-920q83 0 141.5 58.5T680-720v80h40q33 0 56.5 23.5T800-560v400q0 33-23.5 56.5T720-80H240Zm0-80h480v-400H240v400Zm296.5-143.5Q560-327 560-360t-23.5-56.5Q513-440 480-440t-56.5 23.5Q400-393 400-360t23.5 56.5Q447-280 480-280t56.5-23.5ZM360-640h240v-80q0-50-35-85t-85-35q-50 0-85 35t-35 85v80ZM240-160v-400 400Z" /></svg></i>
		<span>Solicitudes con Plus{#if detail}<small>Recíbelas y atiéndelas en orden.</small>{/if}</span>
	{:else}
		<i class="t-icircle"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-520v-320h320v320H120Zm80-80h160v-160H200v160Zm-80 480v-320h320v320H120Zm80-80h160v-160H200v160Zm320-320v-320h320v320H520Zm80-80h160v-160H600v160Zm160 480v-80h80v80h-80ZM520-360v-80h80v80h-80Zm80 80v-80h80v80h-80Zm-80 80v-80h80v80h-80Zm80 80v-80h80v80h-80Zm80-80v-80h80v80h-80Zm0-160v-80h80v80h-80Zm80 80v-80h80v80h-80Z" /></svg></i>
		<span>Tu tarjeta{#if detail}<small>Muéstrala para que te encuentren.</small>{/if}</span>
	{/if}
	<svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg>
</a>
