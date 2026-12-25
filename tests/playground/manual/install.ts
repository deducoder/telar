export const REPOSITORY = 'https://github.com/deducoder/telar';

/** The command that installs a version of Telar: the page Start shows it and the search copies it. */
export const installCommand = (version: string): string => `npm install @deducoder/telar@${version}`;
