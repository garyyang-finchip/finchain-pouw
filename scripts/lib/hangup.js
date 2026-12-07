// Preloaded through NODE_OPTIONS by ignoreHangup (scripts/lib/common.js) into the Node.js processes
// that a long run starts, so that a hangup sent to the run's process group ends none of them.
"use strict";

process.on("SIGHUP", () => {});
