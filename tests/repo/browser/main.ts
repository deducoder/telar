import { mount, type Component } from 'svelte';
import '../../../dist/tokens.css';
import '../../../styles/telar.css';
import pkg from '../../../package.json';
import type { Scenario } from '../playground/Home.svelte';
import type { Piece } from '../playground/PiecePage.svelte';

// Mounts the fixture named in the address (`?fixture=Probe&theme=dark`) the way a product mounts a component.
const fixtures = import.meta.glob<{ default: Component<Record<string, string>> }>(['./fixtures/*.svelte', './scenarios/*.svelte']);
const devices = import.meta.glob<Scenario | undefined>('./scenarios/*.svelte', { import: 'device' });
const galleries = import.meta.glob<Component>('../playground/pieces/*.svelte', { import: 'default' });
// Each address reads only what it shows: an eager glob of the pieces would make every page, the manual's too, ask for all of them at once
const pieceInfo = import.meta.glob<Piece>('../playground/pieces/*.svelte', { import: 'piece' });
const infoOf = async (name: string): Promise<Piece | undefined> => pieceInfo[piecePath(name)]?.();
const params = new URLSearchParams(location.search);
const target = document.getElementById('app')!;
const names = (kind: string) => Object.keys(fixtures).filter((path) => path.startsWith(`./${kind}/`)).map((path) => path.slice(`./${kind}/`.length, -'.svelte'.length));
const piecePath = (name: string) => `../playground/pieces/${name}.svelte`;
const pieceNames = Object.keys(pieceInfo).map((path) => path.slice('../playground/pieces/'.length, -'.svelte'.length));

if (params.has('fixture')) {
	const load = fixtures[`./fixtures/${params.get('fixture')}.svelte`] ?? fixtures[`./scenarios/${params.get('fixture')}.svelte`];
	if (!load) throw new Error(`No fixture named ${params.get('fixture')}`);
	const { default: Fixture } = await load();
	mount(Fixture, { target, props: { ...Object.fromEntries(params), theme: params.get('theme') ?? 'light' } });
} else if (params.has('doc')) {
	// The manual is loaded only for its own address
	const [{ default: ManualPage }, { find }, { sectionsOf }, { docsOf, hasDocs }] = await Promise.all([import('../playground/manual/ManualPage.svelte'), import('../playground/manual/pages'), import('../playground/manual/pieces'), import('../playground/manual/documents')]);
	const path = params.get('doc')!;
	const page = find(path);
	mount(ManualPage, { target, props: { path, page, body: await page?.load(), sections: page?.group === 'Components' && !hasDocs(page.path) ? await sectionsOf(page.path) : [], docs: page?.group === 'Components' ? await docsOf(page.path) : undefined, version: pkg.version } });
} else if (params.has('piece')) {
	const name = params.get('piece')!;
	const load = galleries[piecePath(name)];
	const piece = await infoOf(name);
	(window as unknown as { __piece?: Piece }).__piece = piece;
	const { default: PiecePage } = await import('../playground/PiecePage.svelte');
	mount(PiecePage, { target, props: { name, piece, gallery: load && (await load()) } });
} else {
	const marks = await Promise.all(names('scenarios').map(async (name) => ({ name, ...(await devices[`./scenarios/${name}.svelte`]()) })));
	const device = marks.filter((mark): mark is Scenario => 'title' in mark);
	if (params.has('scenario')) {
		const name = params.get('scenario')!;
		const { default: ScenarioPage } = await import('../playground/ScenarioPage.svelte');
		mount(ScenarioPage, { target, props: { name, scenario: device.find((mark) => mark.name === name) } });
	} else {
		const [{ default: Home }, infos] = await Promise.all([import('../playground/Home.svelte'), Promise.all(pieceNames.map(infoOf))]);
		mount(Home, {
			target,
			props: {
				version: pkg.version,
				device,
				pieces: pieceNames.map((name, at) => ({ name, title: infos[at]!.title, count: infos[at]!.states.length })),
				scenarios: names('scenarios').filter((name) => !device.some((mark) => mark.name === name)),
				fixtures: names('fixtures')
			}
		});
	}
}
document.documentElement.dataset.ready = '1';
