// The plugin as a Pi installs it: its sources alone, in a folder of their own. The repository can't stand in for it on
// a test server, since Pi Roam itself lies in its `node_modules` and no plugin may hold another.

import { cp, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";

const REPOSITORY = fileURLToPath(new URL("../", import.meta.url));
const LEFT_OUT = new Set(["node_modules", ".git", "test"]);

/** A copy of the plugin, until `remove`. */
export type PluginCopy = { readonly folder: string; remove(): Promise<void> };

export async function pluginCopy(): Promise<PluginCopy> {
	const root = await mkdtemp(join(tmpdir(), "beautifulroam-"));
	const folder = join(root, "beautifulroam");
	await cp(REPOSITORY, folder, { recursive: true, filter: (path) => !LEFT_OUT.has(basename(path)) });
	return { folder, remove: () => rm(root, { recursive: true }) };
}
