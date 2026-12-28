const CONTROLS = 'a[href], button, input:not([type="hidden"]), select, textarea, [tabindex]';
/**
 * What a person can reach with the keyboard inside a layer, in its order: the controls and the elements that ask for a tab stop, but not what
 * is taken from Tab, off, not drawn, inert or hidden from a screen reader.
 */
export function focusable(layer) {
    return Array.from(layer.querySelectorAll(CONTROLS)).filter((one) => {
        if (one.getAttribute('tabindex') === '-1' || one.matches(':disabled'))
            return false;
        // The button a `select` draws itself with never takes the focus
        if (one.parentElement?.closest('select'))
            return false;
        // Asked only where there are boxes to ask for
        if (one.checkVisibility?.({ visibilityProperty: true }) === false)
            return false;
        const off = one.closest('[inert], [aria-hidden="true"]');
        return !off || off === layer || !layer.contains(off);
    });
}
