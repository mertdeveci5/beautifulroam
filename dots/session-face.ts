// A session's face: a shape of its own on the dot grid, made from its id, so a session is found by sight in a long list
// and looks the same on every device.

const SIDE = 5;
const HALF = 3;

/** The strength of each dot in session `id`'s face: its left half drawn from the id, its right half the mirror. */
export function sessionFace(id: string): readonly number[] {
	const random = numbersFrom(id);
	const rows = Array.from({ length: SIDE }, () => {
		const half = Array.from({ length: HALF }, () => strength(random()));
		return [half[0], half[1], half[2], half[1], half[0]] as number[];
	});
	return rows.flat();
}

/** A dot is on or barely there, a little more often on, so the shape reads at 20 pixels. */
function strength(random: number): number {
	return random < 0.46 ? 0.1 : 1;
}

/** An endless, repeatable run of numbers from 0 to 1 for `seed` (FNV-1a into mulberry32). */
function numbersFrom(seed: string): () => number {
	let state = 0x811c9dc5;
	for (let at = 0; at < seed.length; at++) state = Math.imul(state ^ seed.charCodeAt(at), 0x01000193);
	return () => {
		state = (state + 0x6d2b79f5) | 0;
		let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
		mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
		return ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296;
	};
}
