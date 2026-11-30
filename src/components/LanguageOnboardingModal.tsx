import { Check, Globe, Volume2 } from 'lucide-react';
import type { LanguageCode } from '../data/hospitalMap.ts';
import { LANGUAGE_OPTIONS, UI_TRANSLATIONS } from '../data/translations.ts';

interface LanguageOnboardingModalProps {
  isOpen: boolean;
  selectedLanguage: LanguageCode;
  isFirstVisit: boolean;
  onSelectLanguage: (lang: LanguageCode) => void;
  onConfirm: () => void;
  onClose?: () => void;
}

export function LanguageOnboardingModal({
  isOpen,
  selectedLanguage,
  isFirstVisit,
  onSelectLanguage,
  onConfirm,
  onClose,
}: LanguageOnboardingModalProps) {
  if (!isOpen) return null;

  const t = UI_TRANSLATIONS[selectedLanguage];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voicecare-language-heading"
    >
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-xl sm:p-8">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Globe className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2
                id="voicecare-language-heading"
                className="text-xl font-bold text-slate-900 sm:text-2xl text-balance"
              >
                {t.welcomeTitle}
              </h2>
              <p className="mt-1 text-sm text-slate-600">{t.chooseLanguagePrompt}</p>
            </div>
          </div>
        </div>

        <p className="mb-5 text-sm leading-relaxed text-slate-600 sm:text-base">
          {t.welcomeSubtitle}
        </p>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {LANGUAGE_OPTIONS.map((opt) => {
            const active = selectedLanguage === opt.code;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => onSelectLanguage(opt.code)}
                className={`flex min-h-[88px] flex-col items-start justify-between rounded-xl border p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                  active
                    ? 'border-teal-600 bg-teal-50 text-teal-950'
                    : 'border-slate-200 bg-white text-slate-900 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xl font-bold">{opt.nativeName}</span>
                  {active && (
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-teal-600 text-white">
                      <Check className="h-4 w-4" aria-hidden="true" />
                    </span>
                  )}
                </div>
                <div className="mt-2">
                  <div className="text-xs font-medium text-slate-500">{opt.englishName}</div>
                  <div className="mt-0.5 text-xs text-slate-600">{opt.samplePhrase}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600 sm:text-sm">
          <div className="flex items-center gap-2 font-semibold text-slate-800">
            <Volume2 className="h-4 w-4 shrink-0 text-teal-700" aria-hidden="true" />
            <span>{t.sampleDisclaimerTitle}</span>
          </div>
          <p className="mt-1 text-slate-600">{t.sampleDisclaimerText}</p>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
          {!isFirstVisit && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 whitespace-nowrap shrink-0"
            >
              Close
            </button>
          )}
          <button
            type="button"
            onClick={onConfirm}
            className="min-h-[48px] w-full rounded-xl bg-teal-700 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-teal-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 sm:w-auto whitespace-nowrap shrink-0"
          >
            {t.continueBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
