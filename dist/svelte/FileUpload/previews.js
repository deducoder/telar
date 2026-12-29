const previews = new WeakMap();
/** The address to draw a chosen picture. Each piece that takes it gives it back with `release`. */
export function hold(file) {
    const one = previews.get(file) ?? { urls: new Set(), url: '', held: 0 };
    if (!one.held++)
        one.urls.add((one.url = URL.createObjectURL(file)));
    previews.set(file, one);
    return one.url;
}
/** Whether nobody draws it any more: its address no longer leads anywhere. */
export function release(file) {
    const one = previews.get(file);
    if (!one || --one.held)
        return false;
    URL.revokeObjectURL(one.url);
    return true;
}
/** Whether an address was made here for that file, also one that is already released. */
export const isPreview = (file, url) => previews.get(file)?.urls.has(url) ?? false;
export const previewOf = (file) => (previews.get(file)?.held ? previews.get(file).url : undefined);
