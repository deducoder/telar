import { JSDOM } from 'jsdom';
import type { Component } from 'svelte';
import { render } from 'svelte/server';
import FoundationBody from './FoundationBody.svelte';

const bodies = import.meta.glob<Component>('./manual/pages/foundations/*.svelte', { eager: true, import: 'default' });

/** What a component draws, as the server writes it. It has no size nor style and nothing in it moves: that is read in a browser. */
export const bodyOf = (one: Component<any>, props = {}): HTMLElement => new JSDOM(render(one, { props }).body).window.document.body;
/** The `main` of a page of Foundations (`space`). */
export const drawn = (path: string): HTMLElement => bodyOf(FoundationBody, { Body: bodies[`./manual/pages/foundations/${path}.svelte`] }).querySelector('main')!;

/** All that match inside `within`, in the order of the page. */
export const all = (within: Element, selector: string): HTMLElement[] => [...within.querySelectorAll<HTMLElement>(selector)];
/** What a part of the page says, once its text has no line breaks of its own. */
export const textOf = (node: Element): string => node.textContent!.replace(/\s+/g, ' ');
/** The pages its links to what it does not repeat lead to. */
export const links = (page: Element): string[] => all(page, '.see a').map((node) => node.getAttribute('href')!.match(/doc=([^&]+)/)![1]);
