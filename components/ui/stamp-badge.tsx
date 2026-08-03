import clsx from "clsx";
import { statusLabel, type Lang } from "@/lib/i18n";

const COLOR_MAP: Record<string, string> = {
  Overdue: "text-brick",
  "Due Soon": "text-amber",
  Upcoming: "text-inkdim",
  Paid: "text-teal",
  Draft: "text-inkdim",
  Sent: "text-amber",
  Active: "text-teal",
  "On Hold": "text-amber",
  Completed: "text-teal",
  Cancelled: "text-brick",
  Void: "text-brick",
  Signed: "text-teal",
  Expired: "text-brick",
};

export function StampBadge({ label, lang = "en" }: { label: string; lang?: Lang }) {
  return (
    <span className={clsx("stamp", COLOR_MAP[label] ?? "text-inkdim")}>
      {statusLabel(lang, label)}
    </span>
  );
}
