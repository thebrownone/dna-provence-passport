import { FileSignature, Upload } from "lucide-react";
import { ChangeEvent, useMemo, useState } from "react";
import { demoSequences } from "../data/demoSequences";
import type { Designer, ProvenanceCertificate } from "../types";
import { createCertificate, normalizeDnaSequence, sha256Hex } from "../utils/crypto";
import { CertificateViewer } from "./CertificateViewer";

type SequenceSignerProps = {
  designers: Designer[];
  certificate: ProvenanceCertificate | null;
  onCertificate: (certificate: ProvenanceCertificate) => void;
};

export function SequenceSigner({ designers, certificate, onCertificate }: SequenceSignerProps) {
  const certifiedDesigners = designers.filter((designer) => designer.certified);
  const [designerId, setDesignerId] = useState(certifiedDesigners[0]?.id ?? "");
  const [sequence, setSequence] = useState(demoSequences.verifiedConstruct);
  const [hashPreview, setHashPreview] = useState("");
  const selectedDesigner = useMemo(
    () => designers.find((designer) => designer.id === designerId) ?? certifiedDesigners[0],
    [certifiedDesigners, designerId, designers],
  );
  const normalized = normalizeDnaSequence(sequence);

  async function handleGenerate() {
    if (!selectedDesigner) return;
    onCertificate(await createCertificate(selectedDesigner, sequence));
    setHashPreview(await sha256Hex(normalized.normalized));
  }

  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSequence(await file.text());
  }

  return (
    <div className="two-column">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Sign Sequence</span>
            <h2>Sequence Integrity</h2>
          </div>
          <FileSignature aria-hidden="true" />
        </div>
        <label>
          Verified Designer
          <select value={selectedDesigner?.id ?? ""} onChange={(event) => setDesignerId(event.target.value)}>
            {certifiedDesigners.map((designer) => (
              <option key={designer.id} value={designer.id}>
                {designer.name} - {designer.organization}
              </option>
            ))}
          </select>
        </label>
        <label>
          FASTA Sequence
          <textarea value={sequence} onChange={(event) => setSequence(event.target.value)} />
        </label>
        <div className="toolbar">
          <label className="secondary-button file-button">
            <Upload size={17} aria-hidden="true" />
            Upload FASTA
            <input type="file" accept=".fa,.fasta,.txt" onChange={handleFile} />
          </label>
          <button className="primary-button" type="button" onClick={handleGenerate} disabled={!selectedDesigner}>
            <FileSignature size={18} aria-hidden="true" />
            Generate Certificate
          </button>
        </div>
        {normalized.invalidCharacters.length ? (
          <p className="warning">Invalid DNA characters found: {normalized.invalidCharacters.join(", ")}</p>
        ) : (
          <p className="muted">Normalized sequence length: {normalized.normalized.length} bases.</p>
        )}
        {hashPreview ? (
          <div className="hash-box">
            <span>Last signed hash</span>
            <code>{hashPreview}</code>
          </div>
        ) : null}
      </section>
      <CertificateViewer
        certificate={certificate}
        onCopy={() => navigator.clipboard.writeText(JSON.stringify(certificate, null, 2))}
      />
    </div>
  );
}
