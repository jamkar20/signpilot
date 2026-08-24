import type { WizardStep } from "../types/signing";

interface WizardNavigationProps {
  step: WizardStep;
  canContinue: boolean;
  signing?: boolean;
  onNext: () => void;
  onBack: () => void;
}

export default function WizardNavigation({
  step,
  onNext,
  onBack,
  canContinue,
  signing,
}: WizardNavigationProps) {
  return (
    <div className="mt-6 flex items-center justify-between">
      <button
        type="button"
        onClick={onBack}
        disabled={step === 1 || signing}
        className="rounded-xl border border-zinc-800 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-zinc-900 disabled:invisible"
      >
        Back
      </button>

      <button
        type="button"
        onClick={onNext}
        disabled={!canContinue || signing}
        className="rounded-xl bg-zinc-100 px-5 py-2.5 text-sm font-medium text-zinc-900 transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {signing ? "Signing..." : step === 4 ? "Sign Files" : "Continue"}
      </button>
    </div>
  );
}
