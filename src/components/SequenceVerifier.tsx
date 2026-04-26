import { FileSearch, Upload } from "lucide-react";
import { ChangeEvent, useState } from "react";
import { demoSequences } from "../data/demoSequences";
import type { Designer, ProvenanceCertificate, VerificationResult } from "../types";
import { normalizeDnaSequence, verifyCertificate } from "../utils/crypto";
import { DecisionDashboard } from "./DecisionDashboard";

type SequenceVerifierProps = {
  designers: Designer[];
  certificate: ProvenanceCertificate | null;
  result: VerificationResult | null;
  onResult: (result: VerificationResult) => void;
};

export function SequenceVerifier({ designers, certificate, result, onResult }: SequenceVerifierProps) {
  const [sequence, setSequence] = useState(demoSequences.verifiedConstruct);
  const [certificateJson, setCertificateJson] = useState(certificate ? JSON.stringify(certificate, null, 2) : "");
  const [parseError, setParseError] = useState("");
  const normalized = normalizeDnaSequence(sequence);

  async function handleVerify() {
    setParseError("");
    let parsedCertificate: ProvenanceCertificate | null = null;

    if (certificateJson.trim()) {
      try {
        parsedCertificate = JSON.parse(certificateJson) as ProvenanceCertificate;
      } catch {
        setParseError("Certificate JSON could not be parsed.");
        return;
      }
    }

    onResult(await verifyCertificate(sequence, parsedCertificate, designers));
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
            <span className="eyebrow">Certificate Verification</span>
            <h2>Chain of Custody Check</h2>
          </div>
          <FileSearch aria-hidden="true" />
        </div>
        <label>
          FASTA Sequence
          <textarea value={sequence} onChange={(event) => setSequence(event.target.value)} />
        </label>
        <label>
          Provenance Certificate JSON
          <textarea
            className="certificate-input"
            value={certificateJson}
            onChange={(event) => setCertificateJson(event.target.value)}
            placeholder="Paste certificate JSON, or leave blank to show UNSIGNED"
          />
        </label>
        <div className="toolbar">
          <label className="secondary-button file-button">
            <Upload size={17} aria-hidden="true" />
            Upload Sequence
            <input type="file" accept=".fa,.fasta,.txt" onChange={handleFile} />
          </label>
          <button
            className="secondary-button"
            type="button"
            onClick={() => setCertificateJson(certificate ? JSON.stringify(certificate, null, 2) : "")}
          >
            Use Latest Certificate
          </button>
          <button className="primary-button" type="button" onClick={handleVerify}>
            <FileSearch size={18} aria-hidden="true" />
            Verify
          </button>
        </div>
        {normalized.invalidCharacters.length ? (
          <p className="warning">Invalid DNA characters found: {normalized.invalidCharacters.join(", ")}</p>
        ) : (
          <p className="muted">Only A, T, G, C, and N are accepted after FASTA normalization.</p>
        )}
        {parseError ? <p className="warning">{parseError}</p> : null}
      </section>
      <DecisionDashboard result={result} />
    </div>
  );
}
