// A session in the list, as a conversation: its face, when it last moved and what was said last. Pi Roam's own row draws
// the name, the menu, renaming and dragging, and places this in its end; the styles lay the two out as one card.

import { sessionOf } from "@earendil-works/pi-roam/v1";
import { useHeld, useMessages } from "@earendil-works/pi-roam/v1/web";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { markOf, TimeAgo } from "@earendil-works/pi-roam/v1/web/sessions";
import { useMemo } from "react";
import { DotGrid } from "../dots/dot-grid.tsx";
import { sessionFace } from "../dots/session-face.ts";
import { messages } from "../messages.ts";
import { LastWords } from "../words/contract.ts";
import styles from "./session-line.module.css";

const WORDS = ["words"] as const;

/** Session row `row`'s line; nothing for a row the reader isn't present in, which Pi Roam draws alone. */
export function SessionLine({ row }: { readonly row: RailRow }) {
	const { t } = useMessages(messages);
	const face = useMemo(() => sessionFace(row.workspace), [row.workspace]);
	const present = row.kind === "workspace" && row.presence.kind === "present" ? row.presence : undefined;
	const held = useHeld(LastWords, present === undefined ? undefined : { session: sessionOf(row.workspace) }, WORDS);
	if (present === undefined) return null;
	const status = markOf(present);
	const words = held.kind === "ready" ? held.held.data.words : null;
	const said = words === null ? "" : words.by === "person" ? t("you", words.text) : words.text;
	const line = status === "working" || status === "failed" ? t(status) : said;
	return (
		<span className={styles.line} data-beautifulroam-session={status}>
			<span className={styles.face}>
				<DotGrid rest={face} working={status === "working"} />
			</span>
			<TimeAgo at={present.touchedAt} className={styles.time} data-beautifulroam-time="" />
			<span className={styles.words} title={line === "" ? undefined : line}>
				{line}
			</span>
			{status === "unread" ? <span aria-label={t("unread")} className={styles.dot} role="img" /> : null}
		</span>
	);
}
