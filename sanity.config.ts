import { defineConfig } from "sanity";
import { structureTool } from "sanity/structure";
import { dataset, projectId } from "./sanity/env";
import { schemaTypes } from "./sanity/schemaTypes";
import { structure } from "./sanity/structure";

export default defineConfig({
  basePath: "/studio",
  projectId: projectId || "unconfigured",
  dataset,
  title: "LYDATA CMS Studio",
  plugins: [structureTool({ structure })],
  schema: {
    types: schemaTypes,
  },
});
