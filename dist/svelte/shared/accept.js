/** The type of a file whose browser does not know it, by the end of its name. */
const TYPES = new Map(Object.entries({
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    png: 'image/png',
    gif: 'image/gif',
    webp: 'image/webp',
    avif: 'image/avif',
    heic: 'image/heic',
    heif: 'image/heif',
    svg: 'image/svg+xml',
    pdf: 'application/pdf',
    doc: 'application/msword',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    xls: 'application/vnd.ms-excel',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    ppt: 'application/vnd.ms-powerpoint',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    csv: 'text/csv',
    txt: 'text/plain',
    zip: 'application/zip',
    mp3: 'audio/mpeg',
    m4a: 'audio/mp4',
    mp4: 'video/mp4',
    mov: 'video/quicktime'
}));
/** The type of a file, as the browser says it or, when it does not know it, as the end of its name does. */
export const typeOf = (file) => file.type || TYPES.get(/\.([^.]+)$/.exec(file.name.toLowerCase())?.[1] ?? '') || '';
/** Whether a file is one of the types of an `accept`, as a file input reads it, and weighs no more than `maxBytes`: a drop, or the «all files» of a picker, brings any file. Without types, any one is. */
export function accepts(file, accept = '', maxBytes = Infinity) {
    const types = accept.toLowerCase().split(',').map((one) => one.trim()).filter(Boolean);
    const [name, type] = [file.name.toLowerCase(), typeOf(file)];
    const known = !types.length || types.some((one) => ['*', '*/*'].includes(one) || (one.startsWith('.') ? name.endsWith(one) : one.endsWith('/*') ? type.startsWith(one.slice(0, -1)) : type === one));
    return known && file.size <= maxBytes;
}
