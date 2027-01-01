const SCRIPT_URL = "https://kit.fontawesome.com/de4a56e816.js";

/**
 * Loads the Font Awesome icons, once. Public pages can't use them: the script changes the page
 * before React has taken over the HTML, which makes React throw that HTML away.
 */
const loadFontAwesome = (): void => {
  if (document.querySelector(`script[src="${SCRIPT_URL}"]`)) return;

  const script = document.createElement("script");
  script.src = SCRIPT_URL;
  script.crossOrigin = "anonymous";
  document.head.append(script);
};

export default loadFontAwesome;
