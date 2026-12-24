/** Copy with the old command, for a page the browser does not give the clipboard (an address that is not secure). The field goes in `host`, so a layer that keeps the focus inside it lets it work. */
function legacy(text, host) {
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.setAttribute('aria-hidden', 'true');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    const focused = document.activeElement;
    host.append(field);
    try {
        field.focus();
        field.select();
        return document.execCommand('copy');
    }
    catch {
        return false;
    }
    finally {
        field.remove();
        focused?.focus?.();
    }
}
/** Copies a text: with the clipboard and, when the browser does not let it, with the old command. Says whether it was copied. A text still on its way is handed to the clipboard right away, inside the press, because a browser (Safari) lets copy only while the press lasts. */
export async function copyText(text, host) {
    if (typeof text !== 'string' && typeof ClipboardItem !== 'undefined' && navigator.clipboard?.write) {
        try {
            await navigator.clipboard.write([new ClipboardItem({ 'text/plain': text.then((ready) => new Blob([ready], { type: 'text/plain' })) })]);
            return true;
        }
        catch {
            // The browser did not take it: the text goes by the other ways once it is here
        }
    }
    const ready = await text;
    try {
        await navigator.clipboard.writeText(ready);
        return true;
    }
    catch {
        return legacy(ready, host);
    }
}
