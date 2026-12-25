// The round New beside Search. It opens the start screen, where a session's project, folder and model are chosen; in a
// list that makes no sessions, the sheet that makes its things. Nothing for a reader who can make nothing there.

import { IconButton, Tooltip } from "@earendil-works/elanor-react";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { AddIcon, AddThing, useLinks, useMessages } from "@earendil-works/pi-roam/v1/web";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { useState } from "react";
import { messages } from "../messages.ts";

export function NewButton({ model, className }: { readonly model: RailModel; readonly className: string | undefined }) {
	const { t } = useMessages(messages);
	const links = useLinks();
	const root = model.source.useFacts(model.root);
	const [adding, setAdding] = useState(false);
	if (root.kind !== "ready" || !model.offersAny(root.value)) return null;
	const startsSession = root.value.makes.includes(SessionWorkspace.name);
	const label = t(startsSession ? "newSession" : "new");
	const press = () => {
		if (startsSession) links.open({ kind: "workspace", workspace: model.root });
		else setAdding(true);
	};
	const close = () => setAdding(false);
	return (
		<>
			<Tooltip.Root>
				<Tooltip.Trigger
					render={
						<IconButton
							aria-label={label}
							className={className}
							data-coding-new=""
							hierarchy="tertiary"
							onClick={press}
						/>
					}
				>
					<AddIcon />
				</Tooltip.Trigger>
				<Tooltip.Portal>
					<Tooltip.Positioner side="bottom">
						<Tooltip.Popup>{label}</Tooltip.Popup>
					</Tooltip.Positioner>
				</Tooltip.Portal>
			</Tooltip.Root>
			{adding ? <AddThing onAdded={close} onClose={close} opens workspace={model.root} /> : null}
		</>
	);
}
