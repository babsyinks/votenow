// The shared components' styles load first on every page, so that classes from global.css can
// override them. Otherwise, the development server would add them after global.css.
import.meta.glob("../components/ui/*.module.css", { eager: true });

import "./global.css";
