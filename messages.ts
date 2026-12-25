// The plugin's own words. A session's name, its last words and its time are the session's.

import { beautifulroamPlugin } from "./plugin.ts";

export const messages = beautifulroamPlugin.messages({
	en: {
		sessions: "Sessions",
		newSession: "New session",
		new: "New",
		working: "Working…",
		failed: "Stopped by an error. Open it to see why.",
		unread: "New answer",
		you: (words: string) => `You: ${words}`,
		account: (name: string) => `${name}, account`,
		profile: "Profile and preferences",
		home: "Home",
		settings: "Settings",
		showInList: "Show in the list",
		thingsNone: "Sessions only",
		thingsContent: "Sessions and documents",
		thingsAll: "Everything",
		collapse: "Hide the list",
		expand: "Show the list",
	},
	de: {
		sessions: "Sitzungen",
		newSession: "Neue Sitzung",
		new: "Neu",
		working: "Arbeitet…",
		failed: "Durch einen Fehler gestoppt. Öffnen zeigt warum.",
		unread: "Neue Antwort",
		you: (words: string) => `Du: ${words}`,
		account: (name: string) => `${name}, Konto`,
		profile: "Profil und Einstellungen",
		home: "Start",
		settings: "Einstellungen",
		showInList: "In der Liste zeigen",
		thingsNone: "Nur Sitzungen",
		thingsContent: "Sitzungen und Dokumente",
		thingsAll: "Alles",
		collapse: "Liste ausblenden",
		expand: "Liste einblenden",
	},
});
