import { Handler, schedule } from "@netlify/functions";
import { handler as cleanupDeletedTasksHandler } from "./cleanup-deleted-tasks";

const cronHandler: Handler = async (event, context) => {
  const response = await cleanupDeletedTasksHandler(
    {
      ...event,
      httpMethod: "POST",
    },
    context,
  );

  return response || { statusCode: 200 };
};

export const handler = schedule("0 2 * * *", cronHandler);
