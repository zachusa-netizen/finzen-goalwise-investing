import { getRouteApi } from "@tanstack/react-router";
import type { SiteSettings } from "./site";

const rootApi = getRouteApi("__root__");
export function useSite(): SiteSettings {
  return rootApi.useLoaderData();
}
