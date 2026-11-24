import { mount } from 'svelte';
import '../../../dist/tokens.css';
import '../../../styles/telar.css';

// Mounts the fixture named in the address (`?fixture=Probe&theme=dark`) the way a product mounts a component.
const fixtures = import.meta.glob<{ default: import('svelte').Component<Record<string, string>> }>(['./fixtures/*.svelte', './scenarios/*.svelte']);
const params = new URLSearchParams(location.search);
const load = fixtures[`./fixtures/${params.get('fixture')}.svelte`] ?? fixtures[`./scenarios/${params.get('fixture')}.svelte`];
if (!load) throw new Error(`No fixture named ${params.get('fixture')}`);
const { default: Fixture } = await load();
mount(Fixture, { target: document.getElementById('app')!, props: { ...Object.fromEntries(params), theme: params.get('theme') ?? 'light' } });
document.documentElement.dataset.ready = '1';
