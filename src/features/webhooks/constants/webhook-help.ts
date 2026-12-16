export const WEBHOOK_VERIFICATION_EXAMPLE = `import { Webhook } from "standardwebhooks";

const webhook = new Webhook(process.env.TW_WEBHOOK_SECRET);
const event = webhook.verify(rawBody, {
  "webhook-id": req.headers["webhook-id"],
  "webhook-timestamp": req.headers["webhook-timestamp"],
  "webhook-signature": req.headers["webhook-signature"],
});`;
