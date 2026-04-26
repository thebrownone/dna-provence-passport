export type Designer = {
  id: string;
  name: string;
  organization: string;
  email: string;
  role: string;
  certificationId: string;
  certified: boolean;
  publicKey?: string;
  privateKey?: string;
};

export type ProvenanceCertificate = {
  certificateId: string;
  designerId: string;
  designerName: string;
  organization: string;
  certificationId: string;
  timestamp: string;
  sequenceHash: string;
  signature: string;
  algorithm: string;
};

export type VerificationStatus =
  | "VERIFIED"
  | "UNSIGNED"
  | "MODIFIED"
  | "UNKNOWN_DESIGNER"
  | "INVALID_SIGNATURE";

export type VerificationResult = {
  status: VerificationStatus;
  sequenceHash?: string;
  certificateHash?: string;
  message: string;
  recommendedAction: string;
};

export type NormalizedSequence = {
  normalized: string;
  invalidCharacters: string[];
};
