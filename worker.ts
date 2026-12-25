// The plugin on a session's worker: it reports the session's last words.

import { defineFacet } from "@earendil-works/pi-roam/v1";
import { serveWordsReporter } from "./words/report.ts";

export default defineFacet((host) => {
	serveWordsReporter(host);
});
