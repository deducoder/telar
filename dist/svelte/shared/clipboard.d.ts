/** Copies a text: with the clipboard and, when the browser does not let it, with the old command. Says whether it was copied. A text still on its way is handed to the clipboard right away, inside the press, because a browser (Safari) lets copy only while the press lasts. */
export declare function copyText(text: string | Promise<string>, host: HTMLElement): Promise<boolean>;
