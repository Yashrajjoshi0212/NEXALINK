import { Check } from 'lucide-react';
import { BookingStatus } from '../types';

const STEPS: BookingStatus[] = [
  'Booked',
  'Accepted',
  'On the way',
  'In progress',
  'Completed',
];

interface StatusProgressProps {
  status: BookingStatus;
  rejected?: boolean;
}

export function StatusProgress({ status, rejected }: StatusProgressProps) {
  if (rejected) {
    return (
      <div className="pt-2 text-sm text-[#57534E]">
        Status: <span className="font-medium text-[#1C1917]">Declined by provider</span> — book another available slot from Services.
      </div>
    );
  }

  const currentIdx = STEPS.indexOf(status);

  return (
    <div className="pt-3" aria-label={`Booking progress: ${status}`}>
      <div className="grid grid-cols-5 gap-1.5">
        {STEPS.map((step, index) => {
          const isCompleted = index < currentIdx;
          const isCurrent = index === currentIdx;
          return (
            <div key={step} className="flex flex-col gap-1.5">
              <div
                className={`h-1.5 w-full transition-colors duration-150 ${
                  isCompleted || isCurrent ? 'bg-[#B45309]' : 'bg-[#E5E2DC]'
                }`}
              />
              <div className="flex items-center gap-1 min-w-0">
                {isCompleted ? (
                  <Check className="w-3 h-3 shrink-0 text-[#B45309]" aria-hidden="true" />
                ) : null}
                <span
                  className={`text-[11px] leading-tight truncate ${
                    isCurrent
                      ? 'font-semibold text-[#1C1917]'
                      : isCompleted
                      ? 'text-[#57534E]'
                      : 'text-[#57534E]/70'
                  }`}
                >
                  {step}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
