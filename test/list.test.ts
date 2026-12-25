// The plugin on the real page, in a browser: the list shows a session as a conversation, its menu still opens, the start
// screen shows the question that waits, the Mac app's window buttons stand clear, and the phone's drawer shows the same
// list. The page may log no error.
//
// One server per size of screen. The question is answered last, so every case before it finds it waiting.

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
const WORDS = `${LINE} [data-beautifulroam-words]`;
const CARD = "li[data-coding-item-of=session]";
const WAITING = "[data-beautifulroam-waiting] li a";

/** The room the Mac app's window buttons take at the window's top left. */
const BUTTONS = { width: 296, height: 52 };

/** What the Mac app is to its page: a channel, on which it answers the page's `hello` with the title bar's free area. */
const MAC_APP = `window.webkit = { messageHandlers: { piHost: { postMessage: ({ kind }) => {
	if (kind !== "hello") return;
	const titlebarArea = { x: ${BUTTONS.width}, y: 0, width: innerWidth - ${BUTTONS.width + 8}, height: ${BUTTONS.height} };
	const insets = { top: 0, right: 0, bottom: 0, left: 0 };
	const values = { insets, titlebarArea, titlebarAreaInsetRight: 8, regions: [] };
	const detail = { kind, version: 1, sequence: 1, capabilities: [], values };
	setTimeout(() => dispatchEvent(new CustomEvent("pi-host", { detail })));
} } } };`;

/** The coding app at `viewport`, with one session whose agent answered. */
type App = { readonly page: OpenedPage; readonly session: TestHarness; close(): Promise<void> };

async function app(viewport: Viewport): Promise<App> {
	const plugin: PluginCopy = await pluginCopy();
	const page = await openPage({ plugins: [plugin.folder, TEST_MODEL_PROVIDER], as: owner, viewport }, context);
	const session: TestHarness = await testHarness(page.server, { plugins: [plugin.folder] }, context);
	session.respond([fauxAssistantMessage([fauxText("All tests pass. Shall I release it?")])]);
	await session.ask("Is it ready?", context);
	await page.open("/?app=pi.coding.app");
	return {
		page,
		session,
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
		const [name, words] = [await browser.box("[data-coding-row-name]"), await browser.box(WORDS)];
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
		const words = await browser.box(WORDS);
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

	it("leaves the window's buttons clear in the Mac app, with the pane beside them", async () => {
		const { page } = desk;
		const added = await page.browser.call("Page.addScriptToEvaluateOnNewDocument", { source: MAC_APP });
		try {
			await page.open("/?app=pi.coding.app");
			await page.browser.wait(`document.querySelector("[data-top-bar=desktop]") !== null`);
			await page.browser.wait(`document.querySelector("${WORDS}") !== null`);
			const search = await page.browser.box("[data-command-menu-button]");
			const pane = await page.browser.box("[data-coding-app] > main");
			assert.ok(search.y >= BUTTONS.height, `Search starts ${search.y}px down, under the buttons`);
			assert.ok(pane.x >= BUTTONS.width, `the pane starts ${pane.x}px in, under the buttons`);
			assert.ok(pane.y < BUTTONS.height, "the pane reaches up beside the buttons");
		} finally {
			await page.browser.call("Page.removeScriptToEvaluateOnNewDocument", added as { identifier: string });
		}
	});

	it("shows the question on the start screen until it is answered", async () => {
		const { page, session } = desk;
		await page.open("/?app=pi.coding.app");
		await page.browser.wait(`document.querySelector("${WAITING}")?.textContent.includes("Shall I release it?")`);
		await page.browser.click(WAITING);
		await page.browser.wait(`document.querySelector("${CARD} [data-coding-row][data-active]") !== null`);
		session.respond([fauxAssistantMessage([fauxText("Released.")])]);
		await session.ask("Yes, release it.", context);
		await page.open("/?app=pi.coding.app");
		await page.browser.wait(`document.querySelector("${WORDS}")?.textContent === "Released."`);
		await page.browser.wait(`document.querySelector("${WAITING}") === null`);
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

	it("shows the same list, each menu beside its words", async () => {
		const { browser } = phone.page;
		await browser.click("[data-coding-rail-open]");
		await browser.wait(`document.querySelector("${CARD} [data-coding-more]") !== null`);
		// All edges in one read: the drawer is still sliding in, and they move together.
		const { room, below } = await browser.evaluate<{ room: number; below: number }>(`(() => {
			const menu = document.querySelector("${CARD} [data-coding-more] svg").getBoundingClientRect();
			const words = document.querySelector("${WORDS}").getBoundingClientRect();
			return { room: menu.left - words.right, below: menu.top - words.bottom };
		})()`);
		assert.ok(room >= 0, `the words run ${-room}px under the menu`);
		assert.ok(below < 0, `the menu stands ${below}px below the words`);
	});
});
