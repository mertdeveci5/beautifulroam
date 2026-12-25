// The plugin on the page: a stylesheet over Pi Roam's own tokens, and the few parts whose shape changes, each in place of
// one of Pi Roam's component tokens. Turn the plugin off and every one of them is Pi Roam's again.

import "./look/look.css";
import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { Components, componentOf } from "@earendil-works/pi-roam/v1/web";
import { TitleBarView } from "@earendil-works/pi-roam/v1/web/chrome";
import { RailFootView, RailView } from "@earendil-works/pi-roam/v1/web/coding";
import { WorkingMark } from "@earendil-works/pi-roam/v1/web/transcript";
import { QuietTitleBar } from "./chrome/quiet-title-bar.tsx";
import { DotWorkingMark } from "./dots/working-mark.tsx";
import { messages } from "./messages.ts";
import { ConversationRail } from "./rail/conversation-rail.tsx";
import { PersonFoot } from "./rail/person-foot.tsx";

export default defineFacet((_host, self) => {
	self.contribute(Components, [
		componentOf(RailView, ConversationRail, { replaces: true }),
		componentOf(RailFootView, PersonFoot, { replaces: true }),
		componentOf(TitleBarView, QuietTitleBar, { replaces: true }),
		componentOf(WorkingMark, DotWorkingMark, { replaces: true }),
	]);
	self.contribute(Translations, messages.translations);
});
