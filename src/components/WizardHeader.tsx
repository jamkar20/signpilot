import type { WizardStep } from "../types/signing";

interface WizardHeaderProps {
  step: WizardStep;
}

const steps = [
  {
    id: 1,
    title: "SignTool",
  },
  {
    id: 2,
    title: "Certificate",
  },
  {
    id: 3,
    title: "Options",
  },
  {
    id: 4,
    title: "Files",
  },
];

export default function WizardHeader({ step }: WizardHeaderProps) {
  return (
    <div className="flex justify-center">
      <div className="flex items-center">
        {steps.map((item, index) => {
          const completed = item.id < step;
          const active = item.id === step;

          return (
            <div key={item.id} className="flex items-center">
              <div className="flex w-24 flex-col items-center">
                <div
                  className={[
                    "flex h-8 w-8 items-center justify-center rounded-full text-xs font-medium transition-all duration-300",
                    completed
                      ? "bg-green-500 text-white"
                      : active
                        ? "bg-zinc-100 text-zinc-900"
                        : "bg-zinc-800 text-zinc-500",
                  ].join(" ")}
                >
                  {completed ? "✓" : item.id}
                </div>

                <span
                  className={[
                    "mt-2 text-center text-xs transition-colors",
                    active ? "text-zinc-100" : "text-zinc-500",
                  ].join(" ")}
                >
                  {item.title}
                </span>
              </div>

              {index < steps.length - 1 && (
                <div
                  className={[
                    "h-px w-10 transition-colors duration-300",
                    completed ? "bg-green-500" : "bg-zinc-800",
                  ].join(" ")}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
