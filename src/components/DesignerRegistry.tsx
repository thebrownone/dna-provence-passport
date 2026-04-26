import { BadgeCheck, KeyRound, Plus } from "lucide-react";
import { FormEvent, useState } from "react";
import type { Designer } from "../types";
import { generateSigningKeyPair } from "../utils/crypto";

type DesignerRegistryProps = {
  designers: Designer[];
  onAddDesigner: (designer: Designer) => void;
};

export function DesignerRegistry({ designers, onAddDesigner }: DesignerRegistryProps) {
  const [form, setForm] = useState({
    name: "",
    organization: "",
    role: "Certified DNA Designer",
    email: "",
    certificationId: "",
    certified: true,
  });

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const keys = await generateSigningKeyPair();
    onAddDesigner({
      id: `designer-${crypto.randomUUID().slice(0, 8)}`,
      ...form,
      ...keys,
    });
    setForm({
      name: "",
      organization: "",
      role: "Certified DNA Designer",
      email: "",
      certificationId: "",
      certified: true,
    });
  }

  return (
    <div className="two-column">
      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Designer Registration</span>
            <h2>Verified Designer Profile</h2>
          </div>
          <BadgeCheck aria-hidden="true" />
        </div>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Name
            <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label>
            Organization
            <input
              required
              value={form.organization}
              onChange={(event) => setForm({ ...form, organization: event.target.value })}
            />
          </label>
          <label>
            Role
            <input required value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })} />
          </label>
          <label>
            Email
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
            />
          </label>
          <label className="wide">
            Certification ID
            <input
              required
              value={form.certificationId}
              onChange={(event) => setForm({ ...form, certificationId: event.target.value })}
            />
          </label>
          <label className="toggle-row wide">
            <input
              type="checkbox"
              checked={form.certified}
              onChange={(event) => setForm({ ...form, certified: event.target.checked })}
            />
            Mark as certified in local registry
          </label>
          <button className="primary-button wide" type="submit">
            <Plus size={18} aria-hidden="true" />
            Create Profile and Key Pair
          </button>
        </form>
      </section>

      <section className="panel">
        <div className="panel-heading">
          <div>
            <span className="eyebrow">Local Registry</span>
            <h2>Certified Designers</h2>
          </div>
          <KeyRound aria-hidden="true" />
        </div>
        <div className="designer-list">
          {designers.map((designer) => (
            <article className="designer-card" key={designer.id}>
              <div>
                <strong>{designer.name}</strong>
                <span>{designer.organization}</span>
              </div>
              <span className={`badge ${designer.certified ? "badge-green" : "badge-amber"}`}>
                {designer.certified ? "Certified" : "Uncertified"}
              </span>
              <code>{designer.certificationId}</code>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
