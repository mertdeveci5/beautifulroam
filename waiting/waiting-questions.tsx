// Under the start screen's composer: the questions agents asked last and nobody answered, each a way back into its
// session. Nothing at all while none waits.

import type { SelectionRow, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { useLinks, useMessages, useSelection } from "@earendil-works/pi-roam/v1/web";
import { TimeAgo } from "@earendil-works/pi-roam/v1/web/sessions";
import type { ComposerButtonProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { memo, useId } from "react";
import { Face } from "../faces/face.tsx";
import { messages } from "../messages.ts";
import { useLine } from "../words/use-line.ts";
import { NewestSessions } from "./contract.ts";
import styles from "./waiting-questions.module.css";

/** How many of the newest sessions are asked. An older question is no longer what someone sits down to. */
const LOOKED_AT = 12;

/** The composer's part: its questions where it starts a session, nothing in a session's own composer. */
export function WaitingPart({ where }: ComposerButtonProps) {
	return where.session === undefined ? <WaitingQuestions below={where.workspace} /> : null;
}

function WaitingQuestions({ below }: { readonly below: WorkspaceId }) {
	const { t } = useMessages(messages);
	const heading = useId();
	const sessions = useSelection(NewestSessions, { workspace: below });
	if (sessions.kind !== "ready") return null;
	return (
		<section aria-labelledby={heading} className={styles.waiting} data-beautifulroam-waiting="">
			<h3 className={styles.heading} id={heading}>
				{t("waiting")}
			</h3>
			<ul className={styles.list}>
				{sessions.rows.slice(0, LOOKED_AT).map((row) => (
					<Question key={row.row} row={row} />
				))}
			</ul>
		</section>
	);
}

/** Session `row`'s question, or nothing when it asks none. */
const Question = memo(function Question({ row }: { readonly row: SelectionRow<WorkspaceId> }) {
	const links = useLinks();
	const line = useLine(row.row, row);
	if (line?.asks !== true) return null;
	return (
		<li>
			<a className={styles.question} href={links.href({ kind: "workspace", workspace: row.row })}>
				<Face className={styles.face} id={row.row} />
				<span className={styles.name}>{row.name}</span>
				<TimeAgo at={row.touchedAt} className={styles.time} />
				<span className={styles.words}>{line.text}</span>
			</a>
		</li>
	);
});
