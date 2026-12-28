import { Handler, schedule } from "@netlify/functions";
import { handler as cleanupTempImagesHandler } from "./cleanup-temp-images";

const cronHandler: Handler = async (event, context) => {
  const response = await cleanupTempImagesHandler(
    {
      ...event,
      httpMethod: "POST",
    },
    context,
  );

  return response || { statusCode: 200 };
};

export const handler = schedule("0 1 * * *", cronHandler);
