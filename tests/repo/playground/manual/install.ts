export const REPOSITORY = 'https://github.com/deducoder/telar';

/** The command that installs a version of Telar: the page Start shows it and the search copies it. */
export const installCommand = (version: string): string => `npm install "git+ssh://git@github.com/deducoder/telar.git#v${version}"`;
