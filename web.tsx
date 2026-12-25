// The plugin on the page: a stylesheet over Pi Roam's own tokens, and the few parts whose shape changes, each in place of
// one of Pi Roam's component tokens. Turn the plugin off and every one of them is Pi Roam's again.

import "./look/look.css";
import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { Components, componentOf } from "@earendil-works/pi-roam/v1/web";
import { RailFootView, RailView } from "@earendil-works/pi-roam/v1/web/coding";
import { composerPart } from "@earendil-works/pi-roam/v1/web/transcript";
import { messages } from "./messages.ts";
import { beautifulroamPlugin } from "./plugin.ts";
import { ConversationRail } from "./rail/conversation-rail.tsx";
import { PersonFoot } from "./rail/person-foot.tsx";
import { WaitingPart } from "./waiting/waiting-questions.tsx";

export default defineFacet((_host, self) => {
	self.contribute(Components, [
		componentOf(RailView, ConversationRail, { replaces: true }),
		componentOf(RailFootView, PersonFoot, { replaces: true }),
	]);
	composerPart(self, { slot: "below", part: beautifulroamPlugin.id("waiting"), component: WaitingPart });
	self.contribute(Translations, messages.translations);
});
