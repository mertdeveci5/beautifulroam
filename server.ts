// The plugin on the server: the sessions' last words.

import { defineFacet } from "@earendil-works/pi-roam/v1";
import { serveWords } from "./words/serve.ts";

export default defineFacet((host, self) => {
	serveWords(host, self);
});
