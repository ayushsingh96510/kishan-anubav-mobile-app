import type { TFunction } from "i18next";

export function formatConversationTimestamp(
  isoDate: string | null | undefined,
  t: TFunction<"messages">
): string {
  if (!isoDate) {
    return "";
  }

  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) {
    return "";
  }

  const diffMs = Math.max(0, Date.now() - parsed);
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) {
    return t("justNow");
  }
  if (mins < 60) {
    return t("minutesAgo", { count: mins });
  }
  const hours = Math.floor(mins / 60);
  if (hours < 24) {
    return t("hoursAgo", { count: hours });
  }
  const days = Math.floor(hours / 24);
  if (days < 7) {
    return t("daysAgo", { count: days });
  }

  return new Date(parsed).toLocaleDateString();
}

export function formatMessageTime(isoDate: string): string {
  const parsed = Date.parse(isoDate);
  if (Number.isNaN(parsed)) {
    return "";
  }

  return new Date(parsed).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}
