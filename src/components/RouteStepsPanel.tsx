import {
  Accessibility,
  ArrowUp,
  ArrowUpDown,
  CornerUpLeft,
  CornerUpRight,
  MapPinCheck,
  RotateCcw,
  Square,
  Volume2,
} from 'lucide-react';
import type { ComputedRoute, LanguageCode, TurnType } from '../data/hospitalMap.ts';
import { UI_TRANSLATIONS } from '../data/translations.ts';

interface RouteStepsPanelProps {
  language: LanguageCode;
  route: ComputedRoute | null;
  isSpeaking: boolean;
  onSpeakText: (text: string) => void;
  onStopSpeaking: () => void;
  onClearRoute: () => void;
  largeText: boolean;
  highContrast: boolean;
}

function TurnIcon({ turn }: { turn: TurnType }) {
  switch (turn) {
    case 'left':
      return <CornerUpLeft className="h-5 w-5 text-teal-700" aria-hidden="true" />;
    case 'right':
      return <CornerUpRight className="h-5 w-5 text-teal-700" aria-hidden="true" />;
    case 'elevator-up':
    case 'elevator-down':
      return <ArrowUpDown className="h-5 w-5 text-indigo-700" aria-hidden="true" />;
    case 'arrive':
      return <MapPinCheck className="h-5 w-5 text-emerald-700" aria-hidden="true" />;
    default:
      return <ArrowUp className="h-5 w-5 text-teal-700" aria-hidden="true" />;
  }
}

export function RouteStepsPanel({
  language,
  route,
  isSpeaking,
  onSpeakText,
  onStopSpeaking,
  onClearRoute,
  largeText,
  highContrast,
}: RouteStepsPanelProps) {
  const t = UI_TRANSLATIONS[language];

  if (!route) {
    return null;
  }

  return (
    <section
      aria-label={t.routeSummaryTitle}
      className={`rounded-2xl bg-white p-4 sm:p-5 ${
        highContrast ? 'border-2 border-slate-900' : 'border border-slate-200'
      }`}
    >
      {/* Top summary row */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <h2 className={`font-bold text-slate-900 ${largeText ? 'text-xl' : 'text-lg'}`}>
            {t.routeSummaryTitle}
          </h2>
          <p className={`mt-1 font-medium text-slate-800 ${largeText ? 'text-base' : 'text-sm'}`}>
            {route.originName} → {route.destinationName}
          </p>
          <div className={`mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm ${highContrast ? 'text-slate-900' : 'text-slate-600'}`}>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {route.totalDistanceMeters} {t.metersShort}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular font-semibold text-slate-900">
              {route.estimatedMinutes} {t.minutesShort}
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              <Accessibility className="h-4 w-4 text-teal-700" aria-hidden="true" />
              {t.wheelchairBadge}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-slate-700">{t.demonstrationTag}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() =>
              isSpeaking ? onStopSpeaking() : onSpeakText(route.spokenSummary)
            }
            className={`flex min-h-[44px] items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
              isSpeaking
                ? 'bg-slate-900 text-white hover:bg-slate-800'
                : 'bg-teal-700 text-white hover:bg-teal-800'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{t.stopVoice}</span>
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4" aria-hidden="true" />
                <span>{t.replayVoice}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClearRoute}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{t.clearRoute}</span>
          </button>
        </div>
      </div>

      {/* Step Cards */}
      <ol className="mt-4 space-y-2.5">
        {route.steps.map((step) => (
          <li
            key={step.stepNumber}
            className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white">
                <TurnIcon turn={step.turn} />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-slate-800">
                    {t.stepLabel} {step.stepNumber}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {step.floor === 'ground' ? t.floorGround : t.floorFirst}
                  </span>
                  {step.distanceMeters > 0 && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-tabular">
                        {step.distanceMeters} {t.metersShort}
                      </span>
                    </>
                  )}
                </div>
                <p
                  className={`mt-1 leading-relaxed text-slate-900 ${
                    largeText ? 'text-base sm:text-lg font-medium' : 'text-sm sm:text-base'
                  }`}
                >
                  {step.instruction}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onSpeakText(step.instruction)}
              aria-label={`${t.listenStep} ${t.stepLabel} ${step.stepNumber}`}
              className="flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
