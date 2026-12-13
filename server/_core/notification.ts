import { TRPCError } from "@trpc/server";

export type NotificationPayload = {
  title: string;
  content: string;
};

export async function notifyOwner(payload: NotificationPayload): Promise<boolean> {
  try {
    if (!payload?.title || !payload?.content) {
      throw new TRPCError({ code: "BAD_REQUEST", message: "title and content are required" });
    }
    console.log("[Notification]", payload.title);
    return true;
  } catch (e) {
    console.warn("[Notification] failed", e);
    return false;
  }
}
