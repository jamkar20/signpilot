export type WizardStep = 1 | 2 | 3 | 4;

export type HashAlgorithm = "SHA-256" | "SHA-384" | "SHA-512";

export type CertificateSource = "file" | "store";

export interface SigningState {
  signTool: string | null;

  certificate: string | null;
  certificatePassword: string;

  certificateSource: CertificateSource;
  certificateThumbprint: string;
  certificateStore: string;
  certificateMachineStore: boolean;

  hashAlgorithm: HashAlgorithm;
  timestampEnabled: boolean;
  timestampUrl: string;

  files: string[];
}
