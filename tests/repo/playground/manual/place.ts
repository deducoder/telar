/**
 * A tap on an element of an example shows only its state: the links of an example have no page to go to (`href="#"` stands for the
 * product's own address), so the page of the manual stays where it is and keeps its address. The handlers of the example run first.
 */
export function stayInPlace(event: MouseEvent & { currentTarget: HTMLElement }): void {
	const link = (event.target as Element).closest('a[href]');
	if (link && event.currentTarget.contains(link)) event.preventDefault();
}
