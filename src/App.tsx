import { useState } from "react";
import Wizard from "./components/Wizard";

import type { SigningState, WizardStep } from "./types/signing";

const initialState: SigningState = {
  signTool: null,

  certificate: null,
  certificatePassword: "",

  hashAlgorithm: "SHA-256",

  timestampEnabled: true,

  timestampUrl: "http://ts.quovadisglobal.com/eu",

  certificateSource: "file",
  certificateThumbprint: "",
  certificateStore: "My",
  certificateMachineStore: false,

  files: [],
};

function App() {
  const [step, setStep] = useState<WizardStep>(1);

  const [state, setState] = useState<SigningState>(initialState);

  return (
    <main className="min-h-screen bg-zinc-950 p-3 text-zinc-100">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8">
          <h1 className="text-2xl font-semibold">File Signer</h1>

          <p className="mt-1 text-sm text-zinc-400">
            Digitally sign your files with a code signing certificate.
          </p>
        </header>

        <Wizard
          step={step}
          state={state}
          setState={setState}
          onNext={() => {
            if (step < 4) {
              setStep((step + 1) as WizardStep);
            }
          }}
          onBack={() => {
            if (step > 1) {
              setStep((step - 1) as WizardStep);
            }
          }}
        />
      </div>
    </main>
  );
}

export default App;
