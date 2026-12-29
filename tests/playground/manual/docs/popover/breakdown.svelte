<script lang="ts">
	import List from '../../../../../components/List/List.svelte';
	import Popover from '../../../../../components/Popover/Popover.svelte';
</script>

<List label="Pedido">
	<Popover label="Desglose del total" triggerClass="t-dl-row">
		{#snippet trigger()}Total<span class="v">$540</span><svg class="t-ico" viewBox="0 -960 960 960" aria-hidden="true"><path d="M504-480 320-664l56-56 240 240-240 240-56-56 184-184Z" /></svg>{/snippet}
		<dl>
			<dt>Subtotal</dt>
			<dd>$480</dd>
			<dt>Envío</dt>
			<dd>$60</dd>
			<dt class="is-total">Total</dt>
			<dd class="is-total">$540</dd>
		</dl>
	</Popover>
</List>
