// The sessions the start screen looks through for questions that wait: every one the reader is in below a place, the
// newest activity first.

import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { beautifulroamPlugin } from "../plugin.ts";

export const NewestSessions = beautifulroamPlugin.selection("newest-sessions", {
	kinds: [SessionWorkspace],
	depth: "below",
	sort: [{ by: "touchedAt", dir: "desc" }],
});
