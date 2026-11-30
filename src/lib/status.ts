import type { MessageKey } from "@/components/language-provider";

export const statusMessageKeys: Record<string, MessageKey> = {
  draft: "status.draft",
  submitted: "status.submitted",
  under_review: "status.underReview",
  approved: "status.approved",
  active: "status.active",
  on_hold: "status.onHold",
  completed: "status.completed",
  closed: "status.closed",
  verified: "status.verified",
  rejected: "status.rejected",
  revision_required: "status.revisionRequired",
};
