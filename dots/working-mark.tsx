// The sign of a working agent wherever Pi Roam draws one: the dot grid in place of the comet.

import type { WorkingMarkProps } from "@earendil-works/pi-roam/v1/web/transcript";
import { DotGrid, SPIRAL_REST } from "./dot-grid.tsx";
import styles from "./working-mark.module.css";

export function DotWorkingMark({ working, className }: WorkingMarkProps) {
	return (
		<span
			className={className === undefined ? styles.mark : `${styles.mark} ${className}`}
			data-working={working ? "" : undefined}
		>
			<DotGrid rest={SPIRAL_REST} working={working} />
		</span>
	);
}
