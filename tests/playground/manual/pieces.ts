import { pieces as declaredPieces } from 'virtual:manual-facts';

export { sections as sectionFacts } from 'virtual:manual-facts';

/** The name, the title and the board of every piece: what the search of the manual looks in. */
export const pieceFacts = Object.entries(declaredPieces).map(([name, piece]) => ({ name, title: piece.title, board: piece.board }));
