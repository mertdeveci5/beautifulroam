// The last words served: a session's worker writes its own, and only a person who may read the conversation reads them.
// Seeing a session in a list is less than reading it, so the row's access is not enough here.

import {
	allow,
	constant,
	deny,
	type FacetHost,
	type FacetSelf,
	type PiRoamPrincipal,
} from "@earendil-works/pi-roam/v1";
import { callerKey, SessionAccess } from "@earendil-works/pi-roam/v1/server";
import { SessionRemoved } from "@earendil-works/pi-roam/v1/server/sessions";
import { LastWords, WordsFeed } from "./contract.ts";
import { serveWordsStore, WordsStore } from "./store.ts";

/** Serves `LastWords` and `WordsFeed` on `host`, and forgets a session's words with the session. */
export function serveWords(host: FacetHost<PiRoamPrincipal>, self: FacetSelf): void {
	serveWordsStore(host);
	self.contribute(SessionRemoved, async (session, ctx) => {
		await (await ctx.get(WordsStore, {})).forget({ session }, ctx);
	});
	host.serve(
		LastWords,
		({ session }, _principal, _admitted, self) => {
			const found = self.liveQuery(self.get(WordsStore, {}).rows.ofSession, { session }, { first: 1 });
			return { words: self.derive([found], ([{ rows }]) => rows[0] ?? null) };
		},
		{
			admit: ({ session }, principal, self) => {
				if (principal.kind !== "person") return constant(NOT_A_READER);
				const { answer } = self.get(SessionAccess, { session, callerKey: callerKey(principal) });
				return self.derive([answer], ([given]) => (given?.ticks.includes("read") === true ? READER : NOT_A_READER));
			},
		},
	);
	host.serve(
		WordsFeed,
		(_params, _principal, { session }, self) => {
			const store = self.get(WordsStore, {});
			return { say: (words, ctx) => store.write({ session, words }, ctx) };
		},
		{
			admit: (_params, principal) =>
				constant(principal.kind === "worker" ? allow({ session: principal.session }) : NOT_A_WORKER),
		},
	);
}

const READER = allow({});
const NOT_A_READER = deny("beautifulroam: only someone who may read the session sees its last words");
const NOT_A_WORKER = deny("beautifulroam: only a session's own worker reports its last words");
