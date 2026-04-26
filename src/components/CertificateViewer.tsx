import { Copy, FileCheck2 } from "lucide-react";
import type { ProvenanceCertificate } from "../types";

type CertificateViewerProps = {
  certificate: ProvenanceCertificate | null;
  onCopy?: () => void;
};

export function CertificateViewer({ certificate, onCopy }: CertificateViewerProps) {
  if (!certificate) {
    return (
      <section className="panel empty-panel">
        <FileCheck2 aria-hidden="true" />
        <p>No provenance certificate generated yet.</p>
      </section>
    );
  }

  return (
    <section className="panel certificate-panel">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">Generated Certificate</span>
          <h2>{certificate.certificateId}</h2>
        </div>
        {onCopy ? (
          <button className="icon-button" type="button" onClick={onCopy} title="Copy certificate JSON">
            <Copy size={18} aria-hidden="true" />
          </button>
        ) : null}
      </div>
      <dl className="certificate-grid">
        <div>
          <dt>Designer</dt>
          <dd>{certificate.designerName}</dd>
        </div>
        <div>
          <dt>Organization</dt>
          <dd>{certificate.organization}</dd>
        </div>
        <div>
          <dt>Certification ID</dt>
          <dd>{certificate.certificationId}</dd>
        </div>
        <div>
          <dt>Timestamp</dt>
          <dd>{new Date(certificate.timestamp).toLocaleString()}</dd>
        </div>
      </dl>
      <div className="hash-box">
        <span>Sequence Hash</span>
        <code>{certificate.sequenceHash}</code>
      </div>
      <div className="hash-box">
        <span>Signature</span>
        <code>{certificate.signature}</code>
      </div>
      <p className="muted">Algorithm: {certificate.algorithm}</p>
    </section>
  );
}
