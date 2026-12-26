<script lang="ts">
	import Checkbox from '../../../components/Checkbox/Checkbox.svelte';
	import Choice from '../../../components/Choice/Choice.svelte';
	import Switch from '../../../components/Switch/Switch.svelte';

	let { theme = 'light' }: { theme?: string } = $props();
	const WORD = 'palabramuylarga'.repeat(9).slice(0, 128);
	const URL = 'https://restaurante.example.com/configuracion/avisos/desactivados_por_el_dueño';
	const few = [{ value: 'a', label: WORD, detail: WORD }, { value: 'b', label: 'Corta' }];
	const many = [{ value: 'a', label: WORD, detail: WORD }, ...['b', 'c', 'd', 'e', 'f', 'g'].map((value) => ({ value, label: value }))];
</script>

<div class="telar" data-theme={theme} style="background:var(--surface);color:var(--text);padding:16px;display:flex;flex-direction:column;gap:24px">
	<div class="t-group">
		<Switch label={WORD} detail={WORD} error={`No se pudo abrir ${URL}`} />
		<Switch label="Avisos" error={WORD} />
	</div>
	<Checkbox label={WORD} detail={WORD} />
	<Checkbox label={WORD}>Acepto <a class="t-link t-link--inline" href="#x">{WORD}</a></Checkbox>
	<Choice label="Una" value="a" options={few} />
	<Choice label="Varias" multiple all={WORD} value={['a']} options={few} />
	<Choice label="Una de muchas" value="a" options={many} />
	<Choice label="Varias de muchas" multiple value={['a']} options={many} />
	<div class="t-group"><label class="t-line"><span class="t-icircle"></span><span>{WORD}<small>{WORD}</small></span><input type="checkbox" class="t-check" /></label></div>
</div>
