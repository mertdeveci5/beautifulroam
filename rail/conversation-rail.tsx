// The rail (`RailView`): a search field and New on one line, then every section of Pi Roam's and other plugins' rails,
// their sessions drawn as conversations.

import { useMessages, useMessageText } from "@earendil-works/pi-roam/v1/web";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { type ReactNode, useMemo } from "react";
import { messages } from "../messages.ts";
import styles from "./conversation-rail.module.css";
import { conversational } from "./conversational.ts";
import { NewButton } from "./new-button.tsx";

export function ConversationRail({ model: given }: { readonly model: RailModel }) {
	const { t } = useMessages(messages);
	const text = useMessageText();
	const model = useMemo(() => conversational(given), [given]);
	const header: ReactNode[] = [];
	const body: ReactNode[] = [];
	for (const { part, slot, title, component: Section } of model.sections) {
		const section = <Section key={part} model={model} root={model.root} />;
		if (slot === "header") {
			header.push(section);
			continue;
		}
		body.push(
			<section className={styles.section} data-coding-section={part} key={part}>
				{title === undefined ? null : <h3 className={styles.title}>{text(title)}</h3>}
				{section}
			</section>,
		);
	}
	return (
		<nav aria-label={t("sessions")} className={styles.rail} data-beautifulroam-rail="" data-coding-rail={model.root}>
			<div className={styles.head} data-coding-rail-actions="">
				<div className={styles.actions}>{header}</div>
				<NewButton className={styles.new} model={model} />
			</div>
			<div className={styles.body} data-coding-browse="">
				{body}
			</div>
		</nav>
	);
}
