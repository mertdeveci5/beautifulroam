// What a list says about a session under its name, wherever the session is listed.

import { type SelectionRow, sessionOf, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useHeld, useMessages } from "@earendil-works/pi-roam/v1/web";
import { markOf } from "@earendil-works/pi-roam/v1/web/sessions";
import { messages } from "../messages.ts";
import { LastWords } from "./contract.ts";

const WORDS = ["words"] as const;

/** A session's line: its words, the session's status, and whether they ask the reader something nobody answered yet. */
export type Line = { readonly text: string; readonly status: ReturnType<typeof markOf>; readonly asks: boolean };

/** The line of session `session`, listed with the facts `row`; `undefined` while its words are on their way. */
export function useLine(
	session: WorkspaceId,
	row: Pick<SelectionRow, "attention" | "summary" | "marks">,
): Line | undefined {
	const { t } = useMessages(messages);
	const held = useHeld(LastWords, { session: sessionOf(session) }, WORDS);
	const status = markOf(row);
	if (status === "failed") return { text: t("failed"), status, asks: false };
	if (held.kind === "loading") return undefined;
	const words = held.kind === "ready" ? held.held.data.words : null;
	if (words === null) return { text: status === "working" ? t("working") : "", status, asks: false };
	const text = words.by === "person" ? t("you", words.text) : words.text;
	return { text, status, asks: words.asks && status !== "working" };
}
