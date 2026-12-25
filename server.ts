// The plugin on the server: the sessions' last words, and the list of sessions the start screen looks through.

import { defineFacet } from "@earendil-works/pi-roam/v1";
import { serveSelections } from "@earendil-works/pi-roam/v1/server";
import { NewestSessions } from "./waiting/contract.ts";
import { serveWords } from "./words/serve.ts";

export default defineFacet((host, self) => {
	serveWords(host, self);
	serveSelections(host, [NewestSessions]);
});
