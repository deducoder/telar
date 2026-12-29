import { written, type Attempt } from '../../attempt';

/** A photo of this size, as the file a person chooses. */
function photo(width: number, height: number): File {
	const drawing = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="${width}" height="${height}" fill="#315f4a"/><circle cx="${width / 2}" cy="${height / 2}" r="120" fill="#e8c872"/><circle cx="90" cy="90" r="40" fill="#c96f4a"/></svg>`;
	return written(`new File(['${drawing}'], 'foto.svg', { type: 'image/svg+xml' })`, new File([drawing], 'foto.svg', { type: 'image/svg+xml' }));
}

export const attempt: Attempt = {
	// Another photo starts in the middle, without the way of the one before
	shape: 'Foto',
	picks: [{ name: 'Foto', prop: 'file', options: [['Horizontal', { file: photo(600, 400) }], ['Vertical', { file: photo(400, 600) }], ['Cuadrada', { file: photo(400, 400) }]] }],
	toggles: []
};
