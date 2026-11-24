import { mount } from 'svelte';
import '../../../dist/tokens.css';
import '../../../styles/telar.css';

// Mounts the fixture named in the address (`?fixture=Probe&theme=dark`) the way a product mounts a component.
const fixtures = import.meta.glob<{ default: import('svelte').Component<Record<string, string>> }>(['./fixtures/*.svelte', './scenarios/*.svelte']);
const devices = import.meta.glob<{ title: string; note: string; steps: string[] } | undefined>('./scenarios/*.svelte', { import: 'device' });
const params = new URLSearchParams(location.search);

/** Without a fixture in the address, a list of every fixture and scenario, with the ones to review on the phone marked. */
async function index(): Promise<void> {
	const list = async (title: string, kind: 'fixtures' | 'scenarios') => {
		const items = await Promise.all(
			Object.keys(fixtures)
				.filter((path) => path.startsWith(`./${kind}/`))
				.map(async (path) => {
					const name = path.slice(`./${kind}/`.length, -'.svelte'.length);
					const note = kind === 'scenarios' ? (await devices[path]?.())?.note : undefined;
					return `<li><a href="?fixture=${name}"${note ? ' data-device' : ''}>${name}</a>${note ? ` <small>${note}</small>` : ''}</li>`;
				})
		);
		return `<h2>${title}</h2><ul>${items.join('')}</ul>`;
	};
	document.getElementById('app')!.innerHTML = `<main style="font-family:system-ui;padding:16px"><h1>Telar playground</h1>${await list('Scenarios', 'scenarios')}${await list('Fixtures', 'fixtures')}</main>`;
}

if (!params.has('fixture')) await index();
else {
	const load = fixtures[`./fixtures/${params.get('fixture')}.svelte`] ?? fixtures[`./scenarios/${params.get('fixture')}.svelte`];
	if (!load) throw new Error(`No fixture named ${params.get('fixture')}`);
	const { default: Fixture } = await load();
	mount(Fixture, { target: document.getElementById('app')!, props: { ...Object.fromEntries(params), theme: params.get('theme') ?? 'light' } });
}
document.documentElement.dataset.ready = '1';
