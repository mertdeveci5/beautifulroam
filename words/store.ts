// The last words on the server: one row per session. It checks no caller; `server.ts` decides who writes and who reads.

import {
	bool,
	EpochMs,
	eq,
	type FacetHost,
	method,
	obj,
	type PiRoamPrincipal,
	queries,
	query,
	SessionId,
	str,
} from "@earendil-works/pi-roam/v1";
import { beautifulroamPlugin } from "../plugin.ts";
import { Words } from "./contract.ts";

const Rows = beautifulroamPlugin.table("last-words", {
	version: 1,
	columns: { session: SessionId, text: str(), by: str<Words["by"]>(), asks: bool(), at: EpochMs },
	key: ["session"],
});

export const WordsStore = beautifulroamPlugin.local("words-store", {
	version: 1,
	params: {},
	members: {
		rows: queries(Words, { ofSession: obj({ session: SessionId }) }),
		write: method(obj({ session: SessionId, words: Words })),
		forget: method(obj({ session: SessionId })),
	},
});

/** Serves `WordsStore` on `host`. */
export function serveWordsStore(host: FacetHost<PiRoamPrincipal>): void {
	host.serve(WordsStore, (_params, self) => {
		const rows = self.table(Rows);
		return {
			rows: self.queries(
				rows,
				{ map: ({ text, by, asks, at }) => ({ text, by, asks, at }), reads: ["text", "by", "asks", "at"] },
				{ ofSession: ({ session }) => query(Rows).where((row) => eq(row.session, session)) },
			),
			write: ({ session, words }, ctx) =>
				self.tx(async (tx) => {
					tx.put(rows, { session, ...words });
					return null;
				}, ctx),
			forget: ({ session }, ctx) =>
				self.tx(async (tx) => {
					tx.delete(rows, { session });
					return null;
				}, ctx),
		};
	});
}
