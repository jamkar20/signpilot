import { AnimatePresence, motion } from "framer-motion";

import type { SigningState, WizardStep } from "../types/signing";

import SignToolStep from "./steps/SignToolStep";
import CertificateStep from "./steps/CertificateStep";
import OptionsStep from "./steps/OptionsStep";
import FilesStep from "./steps/FilesStep";
import WizardHeader from "./WizardHeader";
import WizardNavigation from "./WizardNavigation";
import { useState } from "react";
import { signFiles, SignResult } from "../lib/tauri";

interface WizardProps {
  step: WizardStep;
  state: SigningState;

  setState: React.Dispatch<React.SetStateAction<SigningState>>;

  onNext: () => void;
  onBack: () => void;
}

export default function Wizard({
  step,
  state,
  setState,
  onNext,
  onBack,
}: WizardProps) {
  const [direction, setDirection] = useState<1 | -1>(1);

  const [signing, setSigning] = useState(false);

  const [results, setResults] = useState<SignResult[]>([]);

  const [signError, setSignError] = useState<string | null>(null);

  async function handleSign() {
    if (!state.certificate || state.files.length === 0) {
      return;
    }

    setSigning(true);
    setSignError(null);
    setResults([]);

    try {
      const results = await signFiles({
        files: state.files,
        certificate: state.certificate,
        password: state.certificatePassword || undefined,
        hashAlgorithm: state.hashAlgorithm,
        timestampEnabled: state.timestampEnabled,
        timestampUrl: state.timestampEnabled ? state.timestampUrl : undefined,
      });

      setResults(results);
    } catch (error) {
      setSignError(String(error));
    } finally {
      setSigning(false);
    }
  }

  function canContinue(): boolean {
    switch (step) {
      case 1:
        return !!state.signTool;

      case 2:
        return !!state.certificate;

      case 3:
        if (state.timestampEnabled) {
          return state.timestampUrl.trim().length > 0;
        }

        return true;

      case 4:
        return state.files.length > 0;

      default:
        return false;
    }
  }

  function handleNext() {
    if (!canContinue()) {
      return;
    }

    if (step === 4) {
      handleSign();
      return;
    }

    setDirection(1);

    onNext();
  }

  function handleBack() {
    setDirection(-1);
    onBack();
  }

  function signMoreFiles() {
    setResults([]);
    setSignError(null);

    setState((current) => ({
      ...current,
      files: [],
    }));
  }

  return (
    <div className="mx-auto w-full max-w-2xl">
      <WizardHeader step={step} />

      <div className="mt-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{
              opacity: 0,
              x: direction * 30,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            exit={{
              opacity: 0,
              x: direction * -30,
            }}
            transition={{
              duration: 0.22,
              ease: "easeOut",
            }}
          >
            {step === 1 && <SignToolStep state={state} setState={setState} />}

            {step === 2 && (
              <CertificateStep state={state} setState={setState} />
            )}

            {step === 3 && <OptionsStep state={state} setState={setState} />}

            {step === 4 && (
              <FilesStep
                state={state}
                setState={setState}
                results={results}
                signing={signing}
                signError={signError}
                onSignMore={signMoreFiles}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <WizardNavigation
        step={step}
        onNext={handleNext}
        onBack={handleBack}
        canContinue={canContinue()}
      />
    </div>
  );
}
