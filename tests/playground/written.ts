import type { Block } from './manual/docs/types';

/** A rule of the manual without the idea it starts with: `<b>Idea.</b> rule` is `rule`. */
export const rule = (item: string) => item.replace(/^<b>.*?<\/b> /, '');

/** All that a section says, in its order, whether a paragraph, the sentence of a state, a rule or a row of a table says it. */
export const said = (blocks: Block[]): string[] =>
	blocks.flatMap((block) => (block.type === 'text' ? [block.text] : block.type === 'states' ? block.states.map((one) => one.text) : block.type === 'rules' ? block.items.map(rule) : block.type === 'table' ? block.rows.map((row) => row.join(' | ')) : []));
