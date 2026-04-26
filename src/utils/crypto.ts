import type { Designer, NormalizedSequence, ProvenanceCertificate, VerificationResult } from "../types";

const encoder = new TextEncoder();

export function normalizeDnaSequence(input: string): NormalizedSequence {
  // FASTA headers are metadata, so provenance is computed from sequence bases only.
  const body = input
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith(">"))
    .join("")
    .replace(/\s/g, "")
    .toUpperCase();

  const invalidCharacters = Array.from(new Set(body.replace(/[ATGCN]/g, "").split("").filter(Boolean)));
  return { normalized: body, invalidCharacters };
}

export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function generateSigningKeyPair(): Promise<{ publicKey: string; privateKey: string }> {
  const keyPair = await crypto.subtle.generateKey(
    {
      name: "ECDSA",
      namedCurve: "P-256",
    },
    true,
    ["sign", "verify"],
  );

  const [publicKey, privateKey] = await Promise.all([
    exportKey(keyPair.publicKey, "spki"),
    exportKey(keyPair.privateKey, "pkcs8"),
  ]);

  return { publicKey, privateKey };
}

export async function signSequenceHash(sequenceHash: string, privateKeyPem: string): Promise<string> {
  const privateKey = await importPrivateKey(privateKeyPem);
  const signature = await crypto.subtle.sign(
    {
      name: "ECDSA",
      hash: "SHA-256",
    },
    privateKey,
    encoder.encode(sequenceHash),
  );
  return arrayBufferToBase64(signature);
}

export async function verifySignature(sequenceHash: string, signature: string, publicKeyPem: string): Promise<boolean> {
  const publicKey = await importPublicKey(publicKeyPem);
  return crypto.subtle.verify(
    {
      name: "ECDSA",
      hash: "SHA-256",
    },
    publicKey,
    base64ToArrayBuffer(signature),
    encoder.encode(sequenceHash),
  );
}

export async function createCertificate(designer: Designer, fastaSequence: string): Promise<ProvenanceCertificate> {
  if (!designer.privateKey) {
    throw new Error("Designer does not have a private signing key in this local prototype.");
  }

  const { normalized } = normalizeDnaSequence(fastaSequence);
  const sequenceHash = await sha256Hex(normalized);
  // The certificate signs the stable SHA-256 digest, not the raw FASTA text.
  const signature = await signSequenceHash(sequenceHash, designer.privateKey);

  return {
    certificateId: `CERT-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    designerId: designer.id,
    designerName: designer.name,
    organization: designer.organization,
    certificationId: designer.certificationId,
    timestamp: new Date().toISOString(),
    sequenceHash,
    signature,
    algorithm: "ECDSA P-256 + SHA-256 via Web Crypto",
  };
}

export async function verifyCertificate(
  fastaSequence: string,
  certificate: ProvenanceCertificate | null,
  designers: Designer[],
): Promise<VerificationResult> {
  const { normalized } = normalizeDnaSequence(fastaSequence);
  const sequenceHash = await sha256Hex(normalized);

  if (!certificate) {
    return {
      status: "UNSIGNED",
      sequenceHash,
      message: "No provenance certificate was supplied for this sequence.",
      recommendedAction: "Manual review required",
    };
  }

  const designer = designers.find((candidate) => candidate.id === certificate.designerId);
  // Certification is checked against the local registry to model institutional trust.
  const designerCertified = designer?.certified === true && designer.certificationId === certificate.certificationId;

  if (!designerCertified) {
    return {
      status: "UNKNOWN_DESIGNER",
      sequenceHash,
      certificateHash: certificate.sequenceHash,
      message: "The certificate names a designer who is not currently certified in the local registry.",
      recommendedAction: "Manual review required",
    };
  }

  if (sequenceHash !== certificate.sequenceHash) {
    return {
      status: "MODIFIED",
      sequenceHash,
      certificateHash: certificate.sequenceHash,
      message: "The submitted sequence hash does not match the signed certificate hash.",
      recommendedAction: "Block and investigate",
    };
  }

  if (!designer.publicKey) {
    return {
      status: "INVALID_SIGNATURE",
      sequenceHash,
      certificateHash: certificate.sequenceHash,
      message: "The certified designer record has no public key for signature verification.",
      recommendedAction: "Block and investigate",
    };
  }

  const signatureValid = await verifySignature(certificate.sequenceHash, certificate.signature, designer.publicKey);

  if (!signatureValid) {
    return {
      status: "INVALID_SIGNATURE",
      sequenceHash,
      certificateHash: certificate.sequenceHash,
      message: "The certificate signature could not be verified with the designer public key.",
      recommendedAction: "Block and investigate",
    };
  }

  return {
    status: "VERIFIED",
    sequenceHash,
    certificateHash: certificate.sequenceHash,
    message: "The sequence is unchanged, the signature is valid, and the designer is certified.",
    recommendedAction: "Proceed to normal synthesis screening",
  };
}

async function exportKey(key: CryptoKey, format: "spki" | "pkcs8"): Promise<string> {
  const exported = await crypto.subtle.exportKey(format, key);
  return arrayBufferToBase64(exported);
}

async function importPublicKey(publicKey: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "spki",
    base64ToArrayBuffer(publicKey),
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["verify"],
  );
}

async function importPrivateKey(privateKey: string): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "pkcs8",
    base64ToArrayBuffer(privateKey),
    { name: "ECDSA", namedCurve: "P-256" },
    true,
    ["sign"],
  );
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function base64ToArrayBuffer(value: string): ArrayBuffer {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }
  return bytes.buffer;
}
