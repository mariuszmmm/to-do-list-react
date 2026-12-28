import { Handler, schedule } from "@netlify/functions";
import { handler as cleanupOrphanImagesHandler } from "./cleanup-orphan-images";

const cronHandler: Handler = async (event, context) => {
  const response = await cleanupOrphanImagesHandler(
    {
      ...event,
      httpMethod: "POST",
    },
    context,
  );

  return response || { statusCode: 200 };
};

export const handler = schedule("0 3 * * 0", cronHandler);
