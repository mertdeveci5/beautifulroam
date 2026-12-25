// The plugin on the real page, in a browser: the list shows a session as a conversation, its menu still opens, and the
// phone's drawer shows the same list. The page may log no error.
//
// One server per size of screen; its cases only read.

import assert from "node:assert/strict";
import { after, before, describe, it } from "node:test";
import { BACKGROUND_CONTEXT as context } from "@earendil-works/pi-roam/v1";
import {
	BROWSER_SKIP,
	DESKTOP,
	type OpenedPage,
	openPage,
	owner,
	PHONE,
	TEST_MODEL_PROVIDER,
	type TestHarness,
	testHarness,
	type Viewport,
} from "@earendil-works/pi-roam/v1/testing";
import { fauxAssistantMessage, fauxText } from "@earendil-works/pi-roam/v1/worker";
import { type PluginCopy, pluginCopy } from "./plugin-copy.ts";

const LINE = "[data-coding-item-of=session] [data-beautifulroam-session]";
const CARD = "li[data-coding-item-of=session]";

/** The coding app at `viewport`, with one session whose agent answered. */
type App = { readonly page: OpenedPage; close(): Promise<void> };

async function app(viewport: Viewport): Promise<App> {
	const plugin: PluginCopy = await pluginCopy();
	const page = await openPage({ plugins: [plugin.folder, TEST_MODEL_PROVIDER], as: owner, viewport }, context);
	const session: TestHarness = await testHarness(page.server, { plugins: [plugin.folder] }, context);
	session.respond([fauxAssistantMessage([fauxText("All tests pass. Shall I release it?")])]);
	await session.ask("Is it ready?", context);
	await page.open("/?app=pi.coding.app");
	return {
		page,
		close: async () => {
			try {
				await session.close(context);
			} finally {
				await page.close(context);
				await plugin.remove();
			}
		},
	};
}

describe("the list", { skip: BROWSER_SKIP }, () => {
	let desk: App;
	before(async () => {
		desk = await app(DESKTOP);
	});
	after(() => desk?.close());

	it("shows a session's last words under its name", async () => {
		const { browser } = desk.page;
		await browser.wait(`document.querySelector("${LINE}")?.textContent.includes("Shall I release it?")`);
		const [name, words] = [await browser.box("[data-coding-row-name]"), await browser.box(`${LINE} > :nth-child(3)`)];
		assert.ok(words.y >= name.y + name.height - 4, "the words stand under the name");
	});

	it("keeps Pi Roam's own menu on the session", async () => {
		const { browser } = desk.page;
		const card = await browser.box(CARD);
		await browser.call("Input.dispatchMouseEvent", { type: "mouseMoved", x: card.x + 80, y: card.y + 20 });
		await browser.click(`${CARD} [data-coding-more]`);
		await browser.wait(`document.querySelector("[role=menu] [role=menuitem]") !== null`);
		await browser.escape();
		await browser.wait(`document.querySelector("[role=menu], [data-base-ui-inert]") === null`);
	});

	it("opens the session where the card is pressed, also on its last words", async () => {
		const { browser } = desk.page;
		const words = await browser.box(`${LINE} > :nth-child(3)`);
		for (const type of ["mousePressed", "mouseReleased"])
			await browser.call("Input.dispatchMouseEvent", {
				type,
				x: words.x + 20,
				y: words.y + words.height / 2,
				button: "left",
				clickCount: 1,
			});
		await browser.wait(`document.querySelector("${CARD} [data-coding-row][data-active]") !== null`);
	});

	it("logs no error", async () => {
		await desk.page.browser.leave();
		assert.deepEqual(desk.page.browser.errors, []);
	});
});

describe("the phone's drawer", { skip: BROWSER_SKIP }, () => {
	let phone: App;
	before(async () => {
		phone = await app(PHONE);
	});
	after(() => phone?.close());

	it("shows the same list, its words clear of the menu", async () => {
		const { browser } = phone.page;
		await browser.click("[data-coding-rail-open]");
		await browser.wait(`document.querySelector("${CARD} [data-coding-more]") !== null`);
		// Both edges in one read: the drawer is still sliding in, and they move together.
		const room = await browser.evaluate<number>(`
			document.querySelector("${CARD} [data-coding-more] svg").getBoundingClientRect().left -
			document.querySelector("${LINE} > :nth-child(3)").getBoundingClientRect().right`);
		assert.ok(room >= 0, `the words run ${-room}px under the menu`);
	});
});
