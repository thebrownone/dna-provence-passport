import { AlertTriangle, Ban, CheckCircle2, HelpCircle, ShieldQuestion } from "lucide-react";
import type { VerificationResult, VerificationStatus } from "../types";

type DecisionDashboardProps = {
  result: VerificationResult | null;
};

const statusConfig: Record<VerificationStatus, { label: string; className: string; Icon: typeof CheckCircle2 }> = {
  VERIFIED: { label: "VERIFIED", className: "verified", Icon: CheckCircle2 },
  UNSIGNED: { label: "UNSIGNED", className: "unsigned", Icon: ShieldQuestion },
  MODIFIED: { label: "MODIFIED", className: "modified", Icon: Ban },
  UNKNOWN_DESIGNER: { label: "UNKNOWN DESIGNER", className: "unknown", Icon: HelpCircle },
  INVALID_SIGNATURE: { label: "INVALID SIGNATURE", className: "modified", Icon: AlertTriangle },
};

export function DecisionDashboard({ result }: DecisionDashboardProps) {
  const fallback: VerificationResult = {
    status: "UNSIGNED",
    message: "Awaiting a sequence verification run.",
    recommendedAction: "Manual review required",
  };
  const activeResult = result ?? fallback;
  const config = statusConfig[activeResult.status];
  const Icon = config.Icon;

  return (
    <section className={`decision-card ${config.className}`}>
      <div className="decision-header">
        <Icon size={24} aria-hidden="true" />
        <span>{config.label}</span>
      </div>
      <p>{activeResult.message}</p>
      <div className="decision-action">
        <span>Synthesis Decision</span>
        <strong>{activeResult.recommendedAction}</strong>
      </div>
      <div className="decision-hashes">
        {activeResult.sequenceHash ? (
          <div>
            <span>Recomputed hash</span>
            <code>{activeResult.sequenceHash}</code>
          </div>
        ) : null}
        {activeResult.certificateHash ? (
          <div>
            <span>Certificate hash</span>
            <code>{activeResult.certificateHash}</code>
          </div>
        ) : null}
      </div>
    </section>
  );
}
