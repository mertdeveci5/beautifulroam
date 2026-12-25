// The last words on a session's worker: after each message of the main conversation, the newest one that says something
// goes to the server. A change only wakes the reporter; what it reads then decides, so nothing is missed or counted.

import {
	awaitWithContext,
	type Context,
	contribute,
	epochOf,
	type FacetHost,
	type PiRoamPrincipal,
	type Reference,
	type RegistryValue,
	reportError,
} from "@earendil-works/pi-roam/v1";
import { conversationId, INPUT_ENTRY, saidParts } from "@earendil-works/pi-roam/v1/harness";
import { type EntryRecord, WorkerRuntime } from "@earendil-works/pi-roam/v1/worker";
import { type OpenHarness, SessionHarness, SessionSettings } from "@earendil-works/pi-roam/v1/worker/harness";
import { beautifulroamPlugin } from "../plugin.ts";
import { type Words, WordsFeed } from "./contract.ts";
import { plainLine } from "./plain-line.ts";

/** How far back to look for a message that says something: past a long run's tool calls and results. */
const LOOK_BACK = 60;

type Settings = RegistryValue<SessionSettings | undefined | null>;

/** Reports this session's last words from `host`, the session's worker. */
export function serveWordsReporter(host: FacetHost<PiRoamPrincipal>): void {
	contribute(host, beautifulroamPlugin.id("words-reporter"), (self) => {
		const runtime = self.registry(WorkerRuntime);
		const harness = self.registry(SessionHarness);
		const settings = self.registry(SessionSettings);
		self.onLive(async (ctx) => {
			const feed = runtime.value.host.hold(WordsFeed, {}, ctx);
			try {
				await report(feed, harness, settings, ctx);
			} finally {
				feed.release();
			}
		});
	});
}

async function report(
	feed: Reference<typeof WordsFeed>,
	harness: RegistryValue<OpenHarness | undefined>,
	settings: Settings,
	context: Context,
): Promise<void> {
	let changed = Promise.withResolvers<void>();
	let entries: { detach(): void } | undefined;
	const follow = () => {
		entries?.detach();
		entries = harness.value?.durable.observeCommits({
			advance: ({ changes }) => {
				if (changes.some((change) => change.type === "entry")) changed.resolve();
			},
			end: () => {},
		});
		changed.resolve();
	};
	const watches = [
		await harness.watch(context),
		await settings.watch(context),
		await feed.state.watch(context),
	] as const;
	watches[0].start(async () => follow());
	watches[1].start(async () => changed.resolve());
	watches[2].start(async () => changed.resolve());
	follow();
	let sent: Words | undefined;
	try {
		while (!context.abortSignal?.aborted) {
			await awaitWithContext(changed.promise, context);
			changed = Promise.withResolvers();
			if (feed.state.value.kind !== "live") continue;
			try {
				const words = await newestWords(harness.value, settings.value, context);
				if (words === undefined || (words.at === sent?.at && words.text === sent.text)) continue;
				await feed.say(words, context);
				sent = words;
			} catch (error) {
				// The next message tries again: a list without a line is no reason to disturb the session's work.
				if (!context.abortSignal?.aborted)
					reportError("beautifulroam: the last words were not reported", error, context);
			}
		}
	} catch (error) {
		if (!context.abortSignal?.aborted) throw error;
	} finally {
		entries?.detach();
		await Promise.all(watches.map((watch) => watch.stop()));
	}
}

/** The newest message of the main conversation that says something; `undefined` for none, or while it can't be read. */
async function newestWords(
	harness: OpenHarness | undefined,
	settings: SessionSettings | undefined | null,
	context: Context,
): Promise<Words | undefined> {
	if (harness === undefined || harness.closing || !settings?.known || settings.ended) return undefined;
	const conversation = await harness.durable.conversation(conversationId(settings.main), context);
	const page = await conversation?.entries({}, LOOK_BACK, undefined, context);
	for (const entry of page?.items ?? []) {
		const words = wordsOf(entry);
		if (words !== undefined) return words;
	}
	return undefined;
}

/** What `entry` says, if it is a person's message or an agent's answer with words. */
function wordsOf(entry: EntryRecord): Words | undefined {
	const message = entry.model?.[0];
	if (message?.role === "user" && entry.kind === INPUT_ENTRY && typeof message.content !== "string") {
		const line = plainLine(textOf(saidParts(message.content, entry)));
		return line && { ...line, by: "person", asks: false, at: epochOf(message.timestamp) };
	}
	if (message?.role === "assistant" && entry.kind === "pi.assistant") {
		const line = plainLine(textOf(message.content));
		return line && { ...line, by: "agent", at: epochOf(message.timestamp) };
	}
	return undefined;
}

/** The text of a message's parts, as one document. */
function textOf(parts: readonly { readonly type: string; readonly text?: string }[]): string {
	return parts.flatMap((part) => (part.type === "text" ? [part.text ?? ""] : [])).join("\n\n");
}
