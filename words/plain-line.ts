// A message as one plain line: what a list can show of an answer written in Markdown.

import { WORDS_MAX } from "./contract.ts";

/** A message's line, and whether it asks the reader something. */
export type PlainLine = { readonly text: string; readonly asks: boolean };

/**
 * `markdown` as one line. An answer that ends in a question gives the question, since that is what waits for the reader;
 * any other gives its beginning. `undefined` when nothing is left to read (an answer that is only code).
 */
export function plainLine(markdown: string): PlainLine | undefined {
	const paragraphs = markdown
		.replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, "\n\n")
		.split(/\n\s*\n/)
		.map(plainParagraph)
		.filter((paragraph) => paragraph !== "");
	const last = paragraphs.at(-1);
	if (last === undefined) return undefined;
	const question = last.endsWith("?") ? lastSentence(last) : undefined;
	return { text: shortened(question ?? paragraphs.join(" ")), asks: question !== undefined };
}

/** A paragraph's words, without its marks; a table has none. */
function plainParagraph(paragraph: string): string {
	return paragraph
		.split("\n")
		.filter((line) => !/^\s*\|/.test(line) && !/^\s*([-*_]\s*){3,}$/.test(line))
		.map((line) => line.replace(/^\s*(#{1,6}\s+|>\s?|[-*+]\s+|\d+[.)]\s+)/, ""))
		.join(" ")
		.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/(\*\*|__|~~|`+)/g, "")
		.replace(/(^|[\s(])[*_](\S(?:.*?\S)?)[*_](?=[\s).,;:!?]|$)/g, "$1$2")
		.replace(/\s+/g, " ")
		.trim();
}

/** The last sentence of `paragraph`. A dot inside a name (`oncall.md`) ends none. */
function lastSentence(paragraph: string): string {
	return paragraph.split(/(?<=[.!?…])\s+/).at(-1) ?? paragraph;
}

/** `text` cut to `WORDS_MAX`, never inside a character. */
function shortened(text: string): string {
	if (text.length <= WORDS_MAX) return text;
	const cut = text.slice(0, WORDS_MAX - 1).replace(/[\uD800-\uDBFF]$/, "");
	return `${cut.trimEnd()}…`;
}
