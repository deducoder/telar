import { mount, type Component } from 'svelte';
import '../../../dist/tokens.css';
import '../../../styles/telar.css';
import pkg from '../../../package.json';
import type { Scenario } from '../playground/ScenarioPage.svelte';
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
	const [{ default: ManualPage }, { find }, { docsOf }] = await Promise.all([import('../playground/manual/ManualPage.svelte'), import('../playground/manual/pages'), import('../playground/manual/documents')]);
	const path = params.get('doc')!;
	const page = find(path);
	mount(ManualPage, { target, props: { path, page, body: await page?.load(), docs: page?.group === 'Components' ? await docsOf(page.path) : undefined, version: pkg.version } });
	// The page draws after the address is read, so the browser has no section to jump to yet: the one the address names (`#demo-switch`) is shown now
	if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
} else if (params.has('screen')) {
	// An example of a page of components on a screen of its own: `?screen=components/selection/switch`
	const [{ default: ScreenPage }, { find }, { docsOf }] = await Promise.all([import('../playground/manual/ScreenPage.svelte'), import('../playground/manual/pages'), import('../playground/manual/documents')]);
	const [, path, id] = /^(.*)\/([^/]+)$/.exec(params.get('screen')!) ?? [];
	const page = find(path ?? '');
	const docs = page ? await docsOf(page.path) : undefined;
	mount(ScreenPage, { target, props: { path: path ?? '', id: id ?? '', demo: docs?.demos[id ?? '']?.component } });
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
