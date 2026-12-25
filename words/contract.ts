// A session's last words: the line a list shows under its name. A page holds them (`LastWords`); the session's own
// worker reports them (`WordsFeed`), so showing a list never starts a session.

import {
	bool,
	EpochMs,
	method,
	nul,
	obj,
	oneOf,
	Server,
	SessionId,
	type Static,
	str,
	union,
} from "@earendil-works/pi-roam/v1";
import { beautifulroamPlugin } from "../plugin.ts";

/** The longest line kept: two lines of a wide list. */
export const WORDS_MAX = 200;

/** What was said last, as one plain line: who said it, and whether it ends by asking the reader something. */
export const Words = obj({
	text: str({ max: WORDS_MAX }),
	by: oneOf("person", "agent"),
	asks: bool(),
	at: EpochMs,
});

/** What was said last (see `Words`). */
export type Words = Static<typeof Words>;

/** The last words of session `session`, for a person who may read its conversation; `null` before any were reported. */
export const LastWords = beautifulroamPlugin.remote("last-words", {
	version: 1,
	params: { session: SessionId },
	hostAddress: () => Server(),
	admission: obj({}),
	state: { words: union([Words, nul()]) },
});

/** Where a session's worker reports its last words. The session comes from the worker's identity, never the report. */
export const WordsFeed = beautifulroamPlugin.remote("words-feed", {
	version: 1,
	params: {},
	hostAddress: () => Server(),
	admission: obj({ session: SessionId }),
	methods: { say: method(Words) },
});
