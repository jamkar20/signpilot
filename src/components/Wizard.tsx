import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

import type { SigningState, WizardStep } from "../types/signing";

import SignToolStep from "./steps/SignToolStep";
import CertificateStep from "./steps/CertificateStep";
import OptionsStep from "./steps/OptionsStep";
import FilesStep from "./steps/FilesStep";
import WizardHeader from "./WizardHeader";
import WizardNavigation from "./WizardNavigation";
import { useState } from "react";
import { signFiles, SignResult } from "../lib/tauri";

const stepVariants = {
  enter: (direction: 1 | -1) => ({
    opacity: 0,
    x: direction * 48,
    scale: 0.985,
  }),
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: (direction: 1 | -1) => ({
    opacity: 0,
    x: direction * -48,
    scale: 0.985,
  }),
};

const reducedVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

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
  const reduceMotion = useReducedMotion();

  const [signing, setSigning] = useState(false);

  const [results, setResults] = useState<SignResult[]>([]);

  const [signError, setSignError] = useState<string | null>(null);

  async function handleSign() {
    if (
      state.certificateSource === "file" &&
      (!state.certificate || state.files.length === 0)
    ) {
      return;
    }

    if (
      state.certificateSource === "store" &&
      state.certificateThumbprint.length < 40
    ) {
      return;
    }

    setSigning(true);
    setSignError(null);
    setResults([]);

    try {
      const results = await signFiles({
        files: state.files,

        certificate:
          state.certificateSource === "file" && !!state.certificate
            ? state.certificate
            : "",

        password:
          state.certificateSource === "file"
            ? state.certificatePassword || undefined
            : undefined,

        certificateSource: state.certificateSource,

        certificateThumbprint:
          state.certificateSource === "store"
            ? state.certificateThumbprint
            : undefined,

        certificateStore:
          state.certificateSource === "store"
            ? state.certificateStore
            : undefined,

        certificateMachineStore: state.certificateMachineStore,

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
        return state.certificateSource === "file"
          ? !!state.certificate
          : state.certificateThumbprint.length === 40;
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

      <div className="-mx-2 mt-3 overflow-x-clip px-2">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={reduceMotion ? reducedVariants : stepVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{
              x: { type: "spring", stiffness: 420, damping: 38, mass: 0.8 },
              scale: { duration: 0.2, ease: "easeOut" },
              opacity: { duration: 0.16, ease: "easeOut" },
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

      {/* layout: buttons glide to their new position when step height changes */}
      <motion.div
        layout="position"
        transition={{ type: "spring", stiffness: 420, damping: 38 }}
      >
        <WizardNavigation
          step={step}
          onNext={handleNext}
          onBack={handleBack}
          canContinue={canContinue()}
          signing={signing}
        />
      </motion.div>
    </div>
  );
}
