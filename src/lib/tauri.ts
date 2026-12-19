import { invoke } from "@tauri-apps/api/core";
import { open } from "@tauri-apps/plugin-dialog";

export interface SignToolInfo {
  found: boolean;
  path: string | null;
}

export interface SignRequest {
  files: string[];

  certificate: string;
  password?: string;

  certificateSource: "file" | "store";
  certificateThumbprint?: string;
  certificateStore?: string;
  certificateMachineStore?: boolean;

  hashAlgorithm: "SHA-256" | "SHA-384" | "SHA-512";
  timestampEnabled: boolean;
  timestampUrl?: string;
}

export interface SignResult {
  file: string;
  success: boolean;
  message: string;
}

export async function detectSignTool(): Promise<SignToolInfo> {
  return await invoke<SignToolInfo>("detect_signtool");
}

export async function selectFiles(): Promise<string[]> {
  const selected = await open({
    multiple: true,
    directory: false,
    title: "Select files to sign",
  });

  if (!selected) {
    return [];
  }

  if (Array.isArray(selected)) {
    return selected;
  }

  return [selected];
}

export async function selectCertificate(): Promise<string | null> {
  const selected = await open({
    multiple: false,
    directory: false,
    title: "Select signing certificate",
    filters: [
      {
        name: "Certificate",
        extensions: ["pfx", "p12"],
      },
    ],
  });

  if (!selected || Array.isArray(selected)) {
    return null;
  }

  return selected;
}

export async function signFiles(
  request: SignRequest
): Promise<SignResult[]> {
  return await invoke<SignResult[]>(
    "sign_files",
    {
      request,
    }
  );
}