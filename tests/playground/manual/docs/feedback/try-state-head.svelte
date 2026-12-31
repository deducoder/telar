<script lang="ts">
	let { tone = 'accent', detail = false, ...props }: { tone?: string; detail?: boolean; [prop: string]: any } = $props();
</script>

{#if tone === 'accent'}
	<div class="t-statehead">
		<span class="ico"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M160-160q-33 0-56.5-23.5T80-240v-480q0-33 23.5-56.5T160-800h640q33 0 56.5 23.5T880-720v480q0 33-23.5 56.5T800-160H160Zm320-280L160-640v400h640v-400L480-440Zm0-80 320-200H160l320 200ZM160-640v-80 480-400Z" /></svg></span>
		<h1>Revisa tu correo</h1>
		{#if detail}<p>Te enviamos un enlace para cambiar la contraseña.</p>{/if}
	</div>
{:else if tone === 'muted'}
	<div class="t-statehead t-statehead--muted">
		<span class="ico"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m612-292 56-56-148-148v-184h-80v216l172 172ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-400Zm0 320q133 0 226.5-93.5T800-480q0-133-93.5-226.5T480-800q-133 0-226.5 93.5T160-480q0 133 93.5 226.5T480-160Z" /></svg></span>
		<h1>En espera</h1>
		{#if detail}<p>Te avisamos cuando haya respuesta.</p>{/if}
	</div>
{:else if tone === 'info'}
	<div class="t-statehead t-statehead--info">
		<span class="ico"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M440-280h80v-240h-80v240Zm68.5-331.5Q520-623 520-640t-11.5-28.5Q497-680 480-680t-28.5 11.5Q440-657 440-640t11.5 28.5Q463-600 480-600t28.5-11.5ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg></span>
		<h1>En revisión</h1>
		{#if detail}<p>Estamos revisando tu solicitud.</p>{/if}
	</div>
{:else if tone === 'warning'}
	<div class="t-statehead t-statehead--warning">
		<span class="ico"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M508.5-291.5Q520-303 520-320t-11.5-28.5Q497-360 480-360t-28.5 11.5Q440-337 440-320t11.5 28.5Q463-280 480-280t28.5-11.5ZM440-440h80v-240h-80v240Zm40 360q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg></span>
		<h1>Falta un dato</h1>
		{#if detail}<p>Complétalo para continuar.</p>{/if}
	</div>
{:else if tone === 'success'}
	<div class="t-statehead t-statehead--success">
		<span class="ico"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m424-296 282-282-56-56-226 226-114-114-56 56 170 170Zm56 216q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg></span>
		<h1>Pagado</h1>
		{#if detail}<p>Tu solicitud ya está en proceso.</p>{/if}
	</div>
{:else if tone === 'danger'}
	<div class="t-statehead t-statehead--danger">
		<span class="ico"><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="m336-280 144-144 144 144 56-56-144-144 144-144-56-56-144 144-144-144-56 56 144 144-144 144 56 56ZM480-80q-83 0-156-31.5T197-197q-54-54-85.5-127T80-480q0-83 31.5-156T197-763q54-54 127-85.5T480-880q83 0 156 31.5T763-763q54 54 85.5 127T880-480q0 83-31.5 156T763-197q-54 54-127 85.5T480-80Zm0-80q134 0 227-93t93-227q0-134-93-227t-227-93q-134 0-227 93t-93 227q0 134 93 227t227 93Zm0-320Z" /></svg></span>
		<h1>No se pudo cobrar</h1>
		{#if detail}<p>Intenta con otra forma de pago.</p>{/if}
	</div>
{/if}
