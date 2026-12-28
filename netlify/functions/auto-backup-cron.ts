import { Handler, schedule } from "@netlify/functions";
import { handler as backupAutoUploadHandler } from "./backup-auto-upload";

const cronHandler: Handler = async (event, context) => {
  const response = await backupAutoUploadHandler(
    {
      ...event,
      httpMethod: "POST",
      headers: {
        ...event.headers,
        "x-cron-secret": process.env.CRON_SECRET || "",
      },
    },
    context,
  );

  return response || { statusCode: 200 };
};

export const handler = schedule("0 4 * * *", cronHandler);
