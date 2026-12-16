import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { loadFundMeasures } from "./fund-data.server";

/** Public: takes scheme codes only and returns measures worked out from published NAVs. */
export const getFundMeasures = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.strictObject({ isins: z.array(z.string().regex(/^IN[A-Z0-9]{10}$/)).min(1).max(25) }).parse(d),
  )
  .handler(async ({ data }) => loadFundMeasures(data.isins));
