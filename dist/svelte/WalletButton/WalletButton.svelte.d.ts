import '../shared/hold.js';
interface Image {
    light: string;
    dark: string;
}
interface Props {
    /** Where Google's "save" link goes; the product builds it. */
    href: string;
    /** The text of Google's button in the active language: it is the accessible name. */
    label: string;
    /** Google's official button images per language, light and dark. Telar ships none. */
    images: Record<string, Image>;
    /** The active language, a key of `images`; the first one passed is used when it is missing. */
    language: string;
    /** The product turns the function off (for example, until Google verifies it): nothing renders. */
    enabled?: boolean;
    /** The product's choice for the menu of this link when it is held: `menu` or `none`. Without it, telar.css decides. */
    hold?: 'menu' | 'none';
}
declare const WalletButton: import("svelte").Component<Props, {}, "">;
type WalletButton = ReturnType<typeof WalletButton>;
export default WalletButton;
