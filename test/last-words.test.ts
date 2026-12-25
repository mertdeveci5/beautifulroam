// The last words end to end, on Pi Roam's real server with a session's real worker and a model that answers by script:
// they follow the conversation, only its readers get them, and they go with the session.
//
// One server and one session serve every case: each case asks its own question and reads the line that follows.

import assert from "node:assert/strict";
import { after, before, it } from "node:test";
import { setImmediate } from "node:timers/promises";
import { BACKGROUND_CONTEXT as context, until } from "@earendil-works/pi-roam/v1";
import {
	owner,
	type PagePerson,
	person,
	refused,
	TEST_MODEL_PROVIDER,
	type TestHarness,
	type TestServer,
	testHarness,
	testServer,
	thingsStore,
	within,
} from "@earendil-works/pi-roam/v1/testing";
import { fauxAssistantMessage, fauxText } from "@earendil-works/pi-roam/v1/worker";
import { LastWords, type Words, WordsFeed } from "../words/contract.ts";
import { WordsStore } from "../words/store.ts";
import { type PluginCopy, pluginCopy } from "./plugin-copy.ts";

let plugin: PluginCopy;
let server: TestServer;
let session: TestHarness;
before(async () => {
	plugin = await pluginCopy();
	server = await testServer({ plugins: [plugin.folder, TEST_MODEL_PROVIDER] }, context);
	session = await testHarness(server, { plugins: [plugin.folder] }, context);
});
after(async () => {
	try {
		await session?.close(context);
	} finally {
		await server?.close(context);
		await plugin?.remove();
	}
});

/** Asks `question`, has the model answer `answer`, and waits for `reader`'s last words to be `done`. */
async function wordsAfter(reader: PagePerson, question: string, answer: string, done: (words: Words) => boolean) {
	const page = await server.client(reader, context);
	const held = page.hold(LastWords, { session: session.session }, context);
	try {
		session.respond([fauxAssistantMessage([fauxText(answer)])]);
		await session.ask(question, context);
		await until(held.words, (words) => words != null && done(words), within("the last words", context));
		return held.words.value;
	} finally {
		held.release();
	}
}

it("shows what the agent said last", async () => {
	const words = await wordsAfter(
		await owner(server, context),
		"Why is checkout slow?",
		"It asked the database **24 times**.",
		(words) => words.text.startsWith("It asked"),
	);
	assert.equal(words?.text, "It asked the database 24 times.");
	assert.deepEqual([words?.by, words?.asks], ["agent", false]);
});

it("shows the question an answer ends in", async () => {
	const words = await wordsAfter(
		await owner(server, context),
		"Make it fast.",
		"It asks once now, and all tests pass. Shall I add the 24-item cart as a test?",
		(words) => words.asks,
	);
	assert.equal(words?.text, "Shall I add the 24-item cart as a test?");
});

it("gives them to a Viewer of the session", async () => {
	const viewer = await person(server, { name: "Ann", in: [session.workspace], role: "viewer" }, context);
	const words = await wordsAfter(viewer, "Yes.", "Added.", (words) => words.text === "Added.");
	assert.equal(words?.by, "agent");
});

it("refuses someone who can't read the session", async () => {
	const outsider = await server.client(await person(server, { name: "Ben" }, context), context);
	await refused(outsider.get(LastWords, { session: session.session }, context), "forbidden");
});

it("takes them from a session's own worker only", async () => {
	const page = await server.client(await owner(server, context), context);
	await refused(page.get(WordsFeed, {}, context), "forbidden");
});

it("forgets them with the session", async () => {
	const store = await thingsStore(server.host, context);
	const rows = () =>
		server.host.root(async (ctx) => {
			const words = await ctx.get(WordsStore, {});
			return (await words.rows.ofSession.page({ session: session.session }, 1, ctx)).items.length;
		}, context);
	assert.equal(await rows(), 1);
	await store.removeWorkspace({ workspace: session.workspace }, context);
	// The clean-up follows the removal; one that never comes runs into the case's own time limit.
	while ((await rows()) > 0) await setImmediate();
});
