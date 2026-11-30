import { Pill } from "@/components/dashboard/primitives";
import { useLanguage } from "@/components/language-provider";
import { statusMessageKeys } from "@/lib/status";

export function StatusPill({ status }: { status: string }) {
  const { t } = useLanguage();
  const key = statusMessageKeys[status];
  return <Pill tone={status}>{key ? t(key) : status.replaceAll("_", " ")}</Pill>;
}
