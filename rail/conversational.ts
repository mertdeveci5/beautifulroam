// The rail's model with sessions drawn as conversations. Only their look changes: every rule, menu and link is Pi Roam's.

import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { SessionLine } from "./session-line.tsx";

/** `model`, whose session rows end in a `SessionLine`, which says their status too (so they have no mark). */
export function conversational(model: RailModel): RailModel {
	return {
		...model,
		look: (row) => {
			const look = model.look(row);
			if (row.kind !== "workspace" || row.workspaceKind !== SessionWorkspace.name) return look;
			return { ...look, line: SessionLine, mark: undefined };
		},
	};
}
