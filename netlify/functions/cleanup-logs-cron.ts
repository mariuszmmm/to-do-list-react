import { Handler, schedule } from "@netlify/functions";
import { handler as cleanupLogsHandler } from "./cleanup-logs";

const cronHandler: Handler = async (event, context) => {
  const response = await cleanupLogsHandler(
    {
      ...event,
      httpMethod: "POST",
    },
    context,
  );

  return response || { statusCode: 200 };
};

export const handler = schedule("30 3 * * 0", cronHandler);
