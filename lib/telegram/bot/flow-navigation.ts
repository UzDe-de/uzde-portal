import { createHmac, timingSafeEqual } from "node:crypto";
import { parseServiceCommand, serviceIdFromCommand } from "../../services/service-inquiry";
import type { ServiceLookup } from "../../services/professional-service-model";

// Only public navigation commands are allowed after discarding an unfinished flow.
const destinations = /^(?:menu|talks|myregistrations|contact|inquiries|notifications|settings|website|events|app|help|uz|de|subscribe|(?:register|question)_\d{1,18})$/;

export function switchTarget(command: string, payload: string | undefined, lookup: ServiceLookup): string | null {
  if (command === "/start" && payload?.startsWith("svc_")) return null;
  const target = command === "/start" ? (payload === "talks" ? "/talks" : "/menu") : command;
  return target.startsWith("/") && (destinations.test(target.slice(1)) || serviceIdFromCommand(target, lookup)) ? target : null;
}

export function parseSwitchCommand(command: string) {
  const match = /^\/switch_([a-f0-9]{24})_([a-z0-9_-]+)$/.exec(command);
  return match && (destinations.test(match[2]) || parseServiceCommand("/" + match[2])) ? { token: match[1], target: "/" + match[2] } : null;
}

// PostgreSQL row versions change when the user advances, cancels or starts a draft.
// Bind the choice to the current flow, requested destination and private user.
function token(userId: number, version: string, target: string): string {
  const secret = process.env.TELEGRAM_WEBHOOK_SECRET;
  if (!secret) throw new Error("Telegram webhook secret missing");
  return createHmac("sha256", secret).update(JSON.stringify(["flow-switch-v1", userId, version, target])).digest("hex").slice(0, 24);
}

export function switchCallback(userId: number, version: string, target: string): string {
  return `/switch_${token(userId, version, target)}_${target.slice(1)}`;
}

export function validSwitch(userId: number, version: string, choice: NonNullable<ReturnType<typeof parseSwitchCommand>>): boolean {
  return timingSafeEqual(Buffer.from(choice.token, "hex"), Buffer.from(token(userId, version, choice.target), "hex"));
}
