// A session in the list, as a conversation: its face, when it last moved and what was said last. Pi Roam's own row draws
// the name, the menu, renaming and dragging, and places this in its end; the styles lay the two out as one card.

import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useMessages } from "@earendil-works/pi-roam/v1/web";
import type { RailRow } from "@earendil-works/pi-roam/v1/web/coding";
import { TimeAgo } from "@earendil-works/pi-roam/v1/web/sessions";
import { useRef } from "react";
import { Face } from "../faces/face.tsx";
import { messages } from "../messages.ts";
import { useLine } from "../words/use-line.ts";
import styles from "./session-line.module.css";

type Present = Extract<Extract<RailRow, { kind: "workspace" }>["presence"], { kind: "present" }>;

/** Session row `row`'s line; nothing for a row the reader isn't present in, which Pi Roam draws alone. */
export function SessionLine({ row }: { readonly row: RailRow }) {
	if (row.kind !== "workspace" || row.presence.kind !== "present") return null;
	return <PresentLine present={row.presence} session={row.workspace} />;
}

function PresentLine({ session, present }: { readonly session: WorkspaceId; readonly present: Present }) {
	const { t } = useMessages(messages);
	const line = useLine(session, present);
	const status = line?.status;
	return (
		<span
			className={styles.line}
			data-beautifulroam-asks={line?.asks === true ? "" : undefined}
			data-beautifulroam-session={status ?? ""}
		>
			<Face className={styles.face} id={session} />
			<TimeAgo at={present.touchedAt} className={styles.time} data-beautifulroam-time="" />
			{line === undefined ? null : <Words text={line.text} />}
			{status === "unread" ? <span aria-label={t("unread")} className={styles.dot} role="img" /> : null}
			{status === "working" ? <span aria-label={t("working")} className={styles.light} role="img" /> : null}
		</span>
	);
}

/** The words. New ones, said while the list is looked at, come in softly; the first ones are simply there. */
function Words({ text }: { readonly text: string }) {
	const first = useRef(text);
	return (
		<span
			className={styles.words}
			data-beautifulroam-words=""
			data-new={text === first.current ? undefined : ""}
			key={text}
		>
			{text}
		</span>
	);
}
