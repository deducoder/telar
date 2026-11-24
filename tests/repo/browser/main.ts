import { mount } from 'svelte';
import '../../../dist/tokens.css';
import '../../../styles/telar.css';
import pkg from '../../../package.json';
import Home from '../playground/Home.svelte';
import ScenarioPage from '../playground/ScenarioPage.svelte';
import type { Scenario } from '../playground/Home.svelte';

// Mounts the fixture named in the address (`?fixture=Probe&theme=dark`) the way a product mounts a component.
const fixtures = import.meta.glob<{ default: import('svelte').Component<Record<string, string>> }>(['./fixtures/*.svelte', './scenarios/*.svelte']);
const devices = import.meta.glob<Scenario | undefined>('./scenarios/*.svelte', { import: 'device' });
const params = new URLSearchParams(location.search);

if (!params.has('fixture')) {
	const names = (kind: string) => Object.keys(fixtures).filter((path) => path.startsWith(`./${kind}/`)).map((path) => path.slice(`./${kind}/`.length, -'.svelte'.length));
	const marks = await Promise.all(names('scenarios').map(async (name) => ({ name, ...(await devices[`./scenarios/${name}.svelte`]()) })));
	const device = marks.filter((mark): mark is Scenario => 'title' in mark);
	const target = document.getElementById('app')!;
	if (params.has('scenario')) {
		const name = params.get('scenario')!;
		mount(ScenarioPage, { target, props: { name, scenario: device.find((mark) => mark.name === name) } });
	} else mount(Home, {
		target,
		props: { version: pkg.version, device, scenarios: names('scenarios').filter((name) => !device.some((mark) => mark.name === name)), fixtures: names('fixtures') }
	});
} else {
	const load = fixtures[`./fixtures/${params.get('fixture')}.svelte`] ?? fixtures[`./scenarios/${params.get('fixture')}.svelte`];
	if (!load) throw new Error(`No fixture named ${params.get('fixture')}`);
	const { default: Fixture } = await load();
	mount(Fixture, { target: document.getElementById('app')!, props: { ...Object.fromEntries(params), theme: params.get('theme') ?? 'light' } });
}
document.documentElement.dataset.ready = '1';
