import { AlertTriangle, CheckCircle2, FileQuestion, FlaskConical, HelpCircle, ShieldCheck, Sparkles } from "lucide-react";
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
type DemoScenarioId = "verified" | "modified" | "unsigned" | "unknown";

const tabs: Array<{ id: Tab; label: string }> = [
  { id: "register", label: "Register Designer" },
  { id: "sign", label: "Sign Sequence" },
  { id: "verify", label: "Verify Sequence" },
  { id: "demo", label: "Demo Scenarios" },
];

const demoScenarioCards: Array<{
  id: DemoScenarioId;
  title: string;
  description: string;
  expectedStatus: VerificationResult["status"];
  tone: "verified" | "modified" | "unsigned" | "unknown";
  Icon: typeof CheckCircle2;
}> = [
  {
    id: "verified",
    title: "Verified Construct",
    description: "Original harmless mock sequence signed by a certified demo designer. Hash matches and signature validates.",
    expectedStatus: "VERIFIED",
    tone: "verified",
    Icon: CheckCircle2,
  },
  {
    id: "modified",
    title: "Modified Sequence",
    description: "Same certificate as the verified example, but the sequence has one base changed after signing.",
    expectedStatus: "MODIFIED",
    tone: "modified",
    Icon: AlertTriangle,
  },
  {
    id: "unsigned",
    title: "Unsigned Sequence",
    description: "A harmless mock sequence submitted without a provenance certificate or chain-of-custody evidence.",
    expectedStatus: "UNSIGNED",
    tone: "unsigned",
    Icon: FileQuestion,
  },
  {
    id: "unknown",
    title: "Unknown Designer",
    description: "A sequence signed by a non-certified demo designer. The provenance exists, but registry trust fails.",
    expectedStatus: "UNKNOWN_DESIGNER",
    tone: "unknown",
    Icon: HelpCircle,
  },
];

function App() {
  const [activeTab, setActiveTab] = useState<Tab>("register");
  const [designers, setDesigners] = useState<Designer[]>([]);
  const [latestCertificate, setLatestCertificate] = useState<ProvenanceCertificate | null>(null);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [selectedDemo, setSelectedDemo] = useState<{
    id: DemoScenarioId;
    sequence: string;
    certificate: ProvenanceCertificate | null;
    result: VerificationResult;
  } | null>(null);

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

  async function runDemoScenario(scenarioId: DemoScenarioId) {
    const certifiedDesigner = designers.find((designer) => designer.certified);
    const uncertifiedDesigner = designers.find((designer) => !designer.certified);
    if (!certifiedDesigner || !uncertifiedDesigner) return;

    const verifiedCertificate = await createCertificate(certifiedDesigner, demoSequences.verifiedConstruct);
    const uncertifiedCertificate = await createCertificate(uncertifiedDesigner, demoSequences.uncertifiedConstruct);

    const scenarioInputs: Record<DemoScenarioId, { sequence: string; certificate: ProvenanceCertificate | null }> = {
      verified: { sequence: demoSequences.verifiedConstruct, certificate: verifiedCertificate },
      modified: { sequence: demoSequences.alteredConstruct, certificate: verifiedCertificate },
      unsigned: { sequence: demoSequences.unsignedConstruct, certificate: null },
      unknown: { sequence: demoSequences.uncertifiedConstruct, certificate: uncertifiedCertificate },
    };
    const scenario = scenarioInputs[scenarioId];

    // These scenarios are intentionally short toy examples for provenance demonstration only.
    setSelectedDemo({
      id: scenarioId,
      sequence: scenario.sequence,
      certificate: scenario.certificate,
      result: await verifyCertificate(scenario.sequence, scenario.certificate, designers),
    });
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
        <section className="demo-layout demo-layout-wide">
          <div className="panel demo-scenario-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Demo Scenarios</span>
                <h2>Example Cards</h2>
              </div>
              <FlaskConical aria-hidden="true" />
            </div>
            <div className="about-demo-card">
              <Sparkles size={18} aria-hidden="true" />
              <div>
                <strong>About These Demos</strong>
                <p>
                  All sequences below are fictional toy sequences with no biological significance. Select a scenario to
                  run it and view the corresponding certificate verification result.
                </p>
              </div>
            </div>
            <div className="scenario-card-grid">
              {demoScenarioCards.map((scenario) => {
                const Icon = scenario.Icon;
                const active = selectedDemo?.id === scenario.id;
                return (
                  <button
                    className={`scenario-card scenario-${scenario.tone} ${active ? "active" : ""}`}
                    key={scenario.id}
                    type="button"
                    onClick={() => runDemoScenario(scenario.id)}
                  >
                    <div className="scenario-card-topline">
                      <Icon size={20} aria-hidden="true" />
                      <span className={`badge status-${scenario.expectedStatus.toLowerCase()}`}>
                        {scenario.expectedStatus.replace("_", " ")}
                      </span>
                    </div>
                    <strong>{scenario.title}</strong>
                    <p>{scenario.description}</p>
                  </button>
                );
              })}
            </div>
          </div>
          <div className="stack">
            <DecisionDashboard result={selectedDemo?.result ?? null} />
            {selectedDemo ? (
              <section className="panel sequence-preview-panel">
                <span className="eyebrow">Sequence Input</span>
                <pre>{selectedDemo.sequence}</pre>
              </section>
            ) : null}
            <CertificateViewer certificate={selectedDemo?.certificate ?? latestCertificate} />
          </div>
        </section>
      ) : null}
    </main>
  );
}

export default App;
