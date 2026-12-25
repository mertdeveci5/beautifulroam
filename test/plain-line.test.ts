// What a list shows of a message written in Markdown: one plain line, the question when it ends in one.

import assert from "node:assert/strict";
import { it } from "node:test";
import { WORDS_MAX } from "../words/contract.ts";
import { plainLine } from "../words/plain-line.ts";

it("gives the beginning of an answer, without its marks", () => {
	assert.deepEqual(plainLine("## Done\n\nThe **cart** asks `once` now, see [the diff](https://pi.dev)."), {
		text: "Done The cart asks once now, see the diff.",
		asks: false,
	});
});

it("gives the question an answer ends in, since that is what waits", () => {
	assert.deepEqual(plainLine("It is in `oncall.md`. All tests pass. Shall I add the migration?"), {
		text: "Shall I add the migration?",
		asks: true,
	});
});

it("doesn't take a question in the middle for one that waits", () => {
	assert.equal(plainLine("Why was it slow? It read every product.")?.asks, false);
});

it("leaves out code, tables and rules", () => {
	const answer = "Before:\n\n```js\nwhy();\n```\n\n| a | b |\n| - | - |\n| 1 | 2 |\n\n---\n\n- First\n- Second";
	assert.equal(plainLine(answer)?.text, "Before: First Second");
});

it("keeps names with underscores and stars whole", () => {
	assert.equal(plainLine("Set `MAX_CART_ITEMS` to 2 * 12, _not_ 24.")?.text, "Set MAX_CART_ITEMS to 2 * 12, not 24.");
});

it("has no line for an answer that is only code", () => {
	assert.equal(plainLine("```\nnpm test\n```"), undefined);
});

it("cuts a long line, never inside a character", () => {
	const text = plainLine("🙂".repeat(WORDS_MAX))?.text ?? "";
	assert.ok(text.length <= WORDS_MAX);
	assert.ok(text.endsWith("🙂…"));
});
