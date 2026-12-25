// A session's face: a shape of dots in a colour of its own, both made from its id, so a session is found by sight in a
// long list and looks the same on every device.

import { type CSSProperties, useMemo } from "react";
import styles from "./face.module.css";

/** The faces' hues, each easy to tell from its neighbours. None is blue: blue is what waits for you. */
const HUES = [25, 55, 86, 140, 172, 208, 300, 345] as const;

/** Every row of five that reads the same from both sides, as its dots' columns: a face is five of them. */
const ROWS = [[], [2], [1, 3], [1, 2, 3], [0, 4], [0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 3, 4]] as const;

/** The fewest and the most dots a shape has: fewer is no shape, more is a block. */
const DOTS = { least: 9, most: 15 } as const;

/** The face of the session whose id is `id`. Decorative: the name beside it says which session it is. */
export function Face({ id, className }: { readonly id: string; readonly className: string | undefined }) {
	const { hue, path } = useMemo(() => faceOf(id), [id]);
	return (
		<svg
			aria-hidden="true"
			className={`${styles.face} ${className}`}
			style={{ "--hue": hue } as CSSProperties}
			viewBox="0 0 24 24"
		>
			<path d={path} />
		</svg>
	);
}

function faceOf(id: string): { readonly hue: number; readonly path: string } {
	const random = numbersFrom(id);
	const hue = HUES[random() % HUES.length] as number;
	for (;;) {
		const dots = Array.from({ length: 5 }, (_, row) =>
			(ROWS[random() % ROWS.length] ?? []).map((column) => `M${2 + column * 5} ${2 + row * 5}h0`),
		).flat();
		if (dots.length >= DOTS.least && dots.length <= DOTS.most) return { hue, path: dots.join("") };
	}
}

/** An endless, repeatable run of whole numbers for `seed` (FNV-1a into mulberry32). */
function numbersFrom(seed: string): () => number {
	let state = 0x811c9dc5;
	for (let at = 0; at < seed.length; at++) state = Math.imul(state ^ seed.charCodeAt(at), 0x01000193);
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return (mixed ^ (mixed >>> 14)) >>> 0;
	};
}
