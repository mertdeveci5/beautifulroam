// The plugin's one mark, a five by five grid of dots. Still, it draws a shape; working, a light runs round it from the
// edge to the middle. The working mark, the start screen and every session's face are this grid.

import styles from "./dot-grid.module.css";

const SIDE = 5;
const DOTS = SIDE * SIDE;

/** Each dot's turn along the spiral, by its place in the grid. */
const SPIRAL: readonly number[] = spiral();

/** How strongly each dot shows at rest, by its place: the spiral, fading towards its start. */
export const SPIRAL_REST: readonly number[] = SPIRAL.map((turn) => 0.16 + (turn / (DOTS - 1)) * 0.78);

/** The grid: `rest` is each dot's strength while still. Decorative; the words beside it say the state. */
export function DotGrid({
	rest,
	working = false,
	className,
}: {
	readonly rest: readonly number[];
	readonly working?: boolean;
	readonly className?: string | undefined;
}) {
	return (
		<svg
			aria-hidden="true"
			className={className === undefined ? styles.grid : `${styles.grid} ${className}`}
			data-working={working ? "" : undefined}
			viewBox="0 0 24 24"
		>
			{rest.map((strength, place) => (
				<circle
					// biome-ignore lint/suspicious/noArrayIndexKey: a dot is its place in the grid.
					key={place}
					cx={2 + (place % SIDE) * 5}
					cy={2 + Math.floor(place / SIDE) * 5}
					opacity={strength}
					r={1.5}
					style={{ "--turn": SPIRAL[place] } as React.CSSProperties}
				/>
			))}
		</svg>
	);
}

/** The order a spiral visits the grid in, clockwise from the first corner to the middle. */
function spiral(): readonly number[] {
	const turns = new Array<number>(DOTS).fill(-1);
	let [column, row, right, down] = [0, 0, 1, 0];
	for (let turn = 0; turn < DOTS; turn++) {
		turns[row * SIDE + column] = turn;
		const ahead = turns[(row + down) * SIDE + column + right];
		const inside = column + right >= 0 && column + right < SIDE && row + down >= 0 && row + down < SIDE;
		if (!inside || ahead !== -1) [right, down] = [-down, right];
		column += right;
		row += down;
	}
	return turns;
}
