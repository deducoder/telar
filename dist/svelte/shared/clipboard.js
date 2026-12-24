/** Copy with the old command, for a page the browser does not give the clipboard (an address that is not secure). The field goes in `host`, so a layer that keeps the focus inside it lets it work. */
function legacy(text, host) {
    const field = document.createElement('textarea');
    field.value = text;
    field.readOnly = true;
    field.setAttribute('aria-hidden', 'true');
    field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    const focused = document.activeElement;
    // A field keeps its own cursor and takes it back with the focus; the text selected in the page has to be selected again
    const selection = focused?.matches('input, textarea') ? null : getSelection();
    const selected = selection?.rangeCount ? [selection.anchorNode, selection.anchorOffset, selection.focusNode, selection.focusOffset] : undefined;
    host.append(field);
    try {
        // The page stays where it is: neither this field nor what had the focus, which can be out of sight, is brought into view
        field.focus({ preventScroll: true });
        field.select();
        return document.execCommand('copy');
    }
    catch {
        return false;
    }
    finally {
        field.remove();
        focused?.focus?.({ preventScroll: true });
        if (selected)
            selection.setBaseAndExtent(...selected);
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
    const ready = typeof text === 'string' ? text : await text;
    try {
        await navigator.clipboard.writeText(ready);
        return true;
    }
    catch {
        return legacy(ready, host);
    }
}
