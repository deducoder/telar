import { hydrate, mount, type Component } from 'svelte';
import '../../dist/tokens.css';
import '../../styles/telar.css';
import type { Scenario } from '../playground/ScenarioPage.svelte';
import type { Piece } from '../playground/PiecePage.svelte';
import { address, addressNow, home } from '../playground/manual/routes';

// Mounts the fixture named in the address (`?fixture=Probe&theme=dark`) the way a product mounts a component.
const fixtures = import.meta.glob<{ default: Component<Record<string, string>> }>(['./fixtures/*.svelte', './scenarios/*.svelte']);
const devices = import.meta.glob<Omit<Scenario, 'name'> | undefined>('./scenarios/*.svelte', { import: 'device' });
const galleries = import.meta.glob<Component>('../playground/pieces/*.svelte', { import: 'default' });
// Each address reads only what it shows: an eager glob of the pieces would make every page, the manual's too, ask for all of them at once
const pieceInfo = import.meta.glob<Piece>('../playground/pieces/*.svelte', { import: 'piece' });
const infoOf = async (name: string): Promise<Piece | undefined> => pieceInfo[piecePath(name)]?.();
const params = new URLSearchParams(location.search);
const target = document.getElementById('app')!;
const piecePath = (name: string) => `../playground/pieces/${name}.svelte`;

// A page of the manual (`?doc=components/selection`); the root opens its start, the same page as `?doc=start`. The manual is loaded only for these addresses
async function mountManual() {
	// What moved is written as it is now, before anything looks for the page or the section it names
	const now = addressNow(location.href);
	if (now) history.replaceState(history.state, '', now);
	const path = new URL(location.href).searchParams.get('doc') ?? home;
	const [{ default: ManualPage }, { version }, { openPage }] = await Promise.all([import('../playground/manual/ManualPage.svelte'), import('../playground/manual/pages'), import('../playground/manual/open')]);
	mount(ManualPage, { target, props: { ...(await openPage(path)), version } });
	// The page draws after the address is read, so the browser has no section to jump to yet: the one the address names (`#demo-switch`) is shown now
	if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

if (params.has('fixture')) {
	const load = fixtures[`./fixtures/${params.get('fixture')}.svelte`] ?? fixtures[`./scenarios/${params.get('fixture')}.svelte`];
	if (!load) throw new Error(`No fixture named ${params.get('fixture')}`);
	const { default: Fixture } = await load();
	// What the server drew of the fixture, when a test leaves it here before the page opens (`prepare`): it is woken up in place
	const drawn = (window as unknown as { __drawn?: string }).__drawn;
	if (drawn) target.innerHTML = drawn;
	(drawn ? hydrate : mount)(Fixture, { target, props: { ...Object.fromEntries(params), theme: params.get('theme') ?? 'light' } });
} else if (params.has('doc')) {
	await mountManual();
} else if (params.has('screen')) {
	// An example of a page of components on a screen of its own: `?screen=components/selection/switch`
	const [{ default: ScreenPage }, { find }, { docsOf }] = await Promise.all([import('../playground/manual/ScreenPage.svelte'), import('../playground/manual/pages'), import('../playground/manual/documents')]);
	const [, path = '', id = ''] = /^(.*)\/([^/]+)$/.exec(params.get('screen')!) ?? [];
	const page = find(path);
	const docs = page ? await docsOf(page.path) : undefined;
	const demo = docs?.demos[id]?.component;
	// An example that is no longer drawn leads to the section that keeps its rules
	const section = new URL(address(path, (params.get('theme') as 'light' | 'dark' | null) ?? undefined), location.href);
	section.hash = id;
	const now = demo ? undefined : (addressNow(section.href) ?? (docs?.sections.some((one) => one.id === id) ? section.href : undefined));
	if (now) {
		history.replaceState(history.state, '', now);
		await mountManual();
	} else mount(ScreenPage, { target, props: { path, id, demo } });
} else if (params.has('drawn')) {
	// The window of an example that is drawn open inside its box: `?drawn=sheets/sheet`, always inside a page of the manual
	const { default: DrawnPage } = await import('../playground/manual/DrawnPage.svelte');
	mount(DrawnPage, { target, props: { file: params.get('drawn')!, theme: params.get('theme') === 'dark' ? 'dark' : 'light' } });
} else if (params.has('piece')) {
	const name = params.get('piece')!;
	const load = galleries[piecePath(name)];
	const piece = await infoOf(name);
	(window as unknown as { __piece?: Piece }).__piece = piece;
	const { default: PiecePage } = await import('../playground/PiecePage.svelte');
	mount(PiecePage, { target, props: { name, piece, gallery: load && (await load()) } });
} else if (params.has('scenario')) {
	const name = params.get('scenario')!;
	const [{ default: ScenarioPage }, scenario] = await Promise.all([import('../playground/ScenarioPage.svelte'), devices[`./scenarios/${name}.svelte`]?.()]);
	mount(ScenarioPage, { target, props: { name, scenario: scenario && { name, ...scenario } } });
} else {
	// The root is the start of the manual, drawn in place: the address stays the root, and its `?theme=` is read as on any page
	await mountManual();
}
document.documentElement.dataset.ready = '1';
