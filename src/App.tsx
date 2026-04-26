import { FlaskConical, GitBranch, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { CertificateViewer } from "./components/CertificateViewer";
import { DecisionDashboard } from "./components/DecisionDashboard";
import { DesignerRegistry } from "./components/DesignerRegistry";
import { SequenceSigner } from "./components/SequenceSigner";
import { SequenceVerifier } from "./components/SequenceVerifier";
import { seedDesigners } from "./data/demoDesigners";
import { demoSequences } from "./data/demoSequences";
import type { Designer, ProvenanceCertificate, VerificationResult } from "./types";
import { createCertificate, generateSigningKeyPair, verifyCertificate } from "./utils/crypto";

type Tab = "register" | "sign" | "verify" | "demo";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "register", label: "Register Designer" },
  { id: "sign", label: "Sign Sequence" },
  { id: "verify", label: "Verify Sequence" },
  { id: "demo", label: "Demo Scenarios" },
];

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("register");
  const [designers, setDesigners] = useState<Designer[]>([]);
  const [latestCertificate, setLatestCertificate] = useState<ProvenanceCertificate | null>(null);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [demoResults, setDemoResults] = useState<Array<{ label: string; result: VerificationResult }>>([]);

  useEffect(() => {
    async function initializeDemoData() {
      const withKeys = await Promise.all(
        seedDesigners.map(async (designer) => ({
          ...designer,
          ...(await generateSigningKeyPair()),
        })),
      );
      setDesigners(withKeys);
      const certifiedDesigner = withKeys.find((designer) => designer.certified);
      if (certifiedDesigner) {
        setLatestCertificate(await createCertificate(certifiedDesigner, demoSequences.verifiedConstruct));
      }
    }

    initializeDemoData();
  }, []);

  async function runDemoScenarios() {
    const certifiedDesigner = designers.find((designer) => designer.certified);
    const uncertifiedDesigner = designers.find((designer) => !designer.certified);
    if (!certifiedDesigner || !uncertifiedDesigner) return;

    const verifiedCertificate = await createCertificate(certifiedDesigner, demoSequences.verifiedConstruct);
    const uncertifiedCertificate = await createCertificate(uncertifiedDesigner, demoSequences.uncertifiedConstruct);

    // These scenarios are intentionally short toy examples for provenance demonstration only.
    const scenarios = [
      {
        label: "Verified harmless construct",
        result: await verifyCertificate(demoSequences.verifiedConstruct, verifiedCertificate, designers),
      },
      {
        label: "Same construct altered by one base pair",
        result: await verifyCertificate(demoSequences.alteredConstruct, verifiedCertificate, designers),
      },
      {
        label: "Unsigned sequence",
        result: await verifyCertificate(demoSequences.unsignedConstruct, null, designers),
      },
      {
        label: "Sequence signed by non-certified designer",
        result: await verifyCertificate(demoSequences.uncertifiedConstruct, uncertifiedCertificate, designers),
      },
    ];

    setDemoResults(scenarios);
    setLatestCertificate(verifiedCertificate);
  }

  return (
    <main>
      <header className="app-header">
        <div>
          <span className="kicker">
            <ShieldCheck size={18} aria-hidden="true" />
            Defensive biosecurity governance prototype
          </span>
          <h1>DNA Provenance Passport</h1>
          <p>Code-signing for synthetic DNA designs</p>
        </div>
        <div className="header-metric">
          <span>Local Registry</span>
          <strong>{designers.filter((designer) => designer.certified).length}</strong>
          <span>certified designers</span>
        </div>
      </header>

      <section className="safety-banner" role="note" aria-label="Demo safety notice">
        Demo-only biosecurity prototype. Uses harmless mock DNA sequences and simulated/local cryptographic credentials.
        Not for real synthesis authorization, clinical use, regulatory compliance, or operational biosecurity decisions.
      </section>

      <section className="explanation">
        <Sparkles aria-hidden="true" />
        <p>
          Screening asks whether DNA is risky; provenance asks whether DNA is trusted. DNA Provenance Passport adds
          source, integrity, and chain-of-custody evidence to defensive review workflows.
        </p>
      </section>

      <section className="workflow" aria-label="Workflow">
        {["Designer", "Sign Sequence", "Generate Certificate", "Verify", "Decision"].map((step, index) => (
          <div className="workflow-step" key={step}>
            <span>{index + 1}</span>
            <strong>{step}</strong>
          </div>
        ))}
      </section>

      <nav className="tabs" aria-label="Main sections">
        {tabs.map((tab) => (
          <button
            className={activeTab === tab.id ? "active" : ""}
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {activeTab === "register" ? (
        <DesignerRegistry designers={designers} onAddDesigner={(designer) => setDesigners([...designers, designer])} />
      ) : null}

      {activeTab === "sign" ? (
        <SequenceSigner designers={designers} certificate={latestCertificate} onCertificate={setLatestCertificate} />
      ) : null}

      {activeTab === "verify" ? (
        <SequenceVerifier
          designers={designers}
          certificate={latestCertificate}
          result={verificationResult}
          onResult={setVerificationResult}
        />
      ) : null}

      {activeTab === "demo" ? (
        <section className="demo-layout">
          <div className="panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Demo Scenarios</span>
                <h2>Hackathon Walkthrough</h2>
              </div>
              <FlaskConical aria-hidden="true" />
            </div>
            <p className="muted">
              These examples use short toy sequences only. They demonstrate provenance, integrity, and registry checks
              without providing biological protocols or operational synthesis guidance.
            </p>
            <button className="primary-button" type="button" onClick={runDemoScenarios}>
              <GitBranch size={18} aria-hidden="true" />
              Run Demo Scenarios
            </button>
            <div className="demo-results">
              {demoResults.map((scenario) => (
                <article className="scenario-row" key={scenario.label}>
                  <div>
                    <strong>{scenario.label}</strong>
                    <span>{scenario.result.message}</span>
                  </div>
                  <span className={`badge status-${scenario.result.status.toLowerCase()}`}>
                    {scenario.result.status.replace("_", " ")}
                  </span>
                </article>
              ))}
            </div>
          </div>
          <div className="stack">
            <CertificateViewer certificate={latestCertificate} />
            <DecisionDashboard result={demoResults[0]?.result ?? null} />
          </div>
        </section>
      ) : null}
    </main>
  );
}

export default App;
