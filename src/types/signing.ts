export type WizardStep = 1 | 2 | 3 | 4;

export type HashAlgorithm = "SHA-256" | "SHA-384" | "SHA-512";

export interface SigningState {
  signTool: string | null;

  certificate: string | null;
  certificatePassword: string;

  hashAlgorithm: HashAlgorithm;
  timestampEnabled: boolean;
  timestampUrl: string;

  files: string[];
}
