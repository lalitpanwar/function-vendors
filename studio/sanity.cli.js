import { defineCliConfig } from "sanity/cli";

export default defineCliConfig({
  api: {
    projectId: process.env.SANITY_STUDIO_PROJECT_ID,
    dataset: process.env.SANITY_STUDIO_DATASET || "production",
  },
  // Chosen once at `sanity deploy`; gives https://<studioHost>.sanity.studio (free).
  studioHost: "hathodi",
  // Written by `sanity deploy`: ties this folder to the deployed Studio, so later deploys do not ask again.
  deployment: {
    appId: "hb0tc6cxgwykk6lib7z0jvj6",
  },
});
