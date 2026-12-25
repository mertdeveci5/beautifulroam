// The maker of the plugin's names: each is `mertdeveci.beautifulroam.<short>`. It imports nothing of the plugin's, so
// every file naming something imports it without a cycle.

import { plugin } from "@earendil-works/pi-roam/v1";

export const beautifulroamPlugin = plugin("mertdeveci.beautifulroam");
