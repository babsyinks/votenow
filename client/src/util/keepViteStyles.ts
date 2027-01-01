/**
 * For the development server only. Browser extensions can add elements to a page before React
 * starts, which is likely on the slow first load. React 18 then empties the document and renders
 * it again, without the style tags that Vite added. This puts them back.
 *
 * React 19 ignores the elements of extensions, so it won't need this.
 *
 * @returns A function for React's `onRecoverableError`, which runs before the browser paints.
 */
export default function keepViteStyles() {
  const styles = [
    ...document.querySelectorAll<HTMLStyleElement>("style[data-vite-dev-id]"),
  ];

  return (error: unknown) => {
    // All of them, because their order matters
    if (styles.some((style) => !style.isConnected)) {
      document.head.append(...styles);
    }
    reportError(error);
  };
}
