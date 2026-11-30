import { MapPin, Navigation } from 'lucide-react';
import {
  getDepartments,
  getLandmarks,
  type LanguageCode,
} from '../data/hospitalMap.ts';
import { UI_TRANSLATIONS } from '../data/translations.ts';

interface DepartmentsDirectoryProps {
  language: LanguageCode;
  currentLocationId: string | null;
  destinationId: string | null;
  onSetOrigin: (id: string) => void;
  onSetDestination: (id: string) => void;
  largeText: boolean;
  highContrast: boolean;
}

export function DepartmentsDirectory({
  language,
  currentLocationId,
  destinationId,
  onSetOrigin,
  onSetDestination,
  largeText,
  highContrast,
}: DepartmentsDirectoryProps) {
  const t = UI_TRANSLATIONS[language];
  const departments = getDepartments();
  const landmarks = getLandmarks();

  return (
    <section
      aria-label={t.quickDepartmentsTitle}
      className={`rounded-2xl bg-white p-4 sm:p-5 ${
        highContrast ? 'border-2 border-slate-900' : 'border border-slate-200'
      }`}
    >
      <div className="border-b border-slate-100 pb-3">
        <h2 className={`font-bold text-slate-900 ${largeText ? 'text-xl' : 'text-lg'}`}>
          {t.quickDepartmentsTitle}
        </h2>
        <p className={`mt-0.5 text-xs sm:text-sm ${highContrast ? 'text-slate-900 font-medium' : 'text-slate-500'}`}>
          {t.demonstrationTag}
        </p>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {departments.map((dept) => {
          const isDest = destinationId === dept.id;
          const isStart = currentLocationId === dept.id;
          return (
            <article
              key={dept.id}
              className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                isDest
                  ? 'border-slate-900 bg-slate-50'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-semibold text-slate-700">
                    {t.roomLabel} {dept.code}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    {dept.floor === 'ground' ? t.floorGround : t.floorFirst}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{dept.hours[language]}</span>
                </div>
                <h3
                  className={`mt-1.5 font-bold text-slate-900 ${
                    largeText ? 'text-lg' : 'text-base'
                  }`}
                >
                  {dept.name[language]}
                </h3>
                <p
                  className={`mt-1 leading-relaxed text-slate-600 ${
                    largeText ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
                  }`}
                >
                  {dept.shortDesc[language]}
                </p>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onSetOrigin(dept.id)}
                  className={`flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors sm:text-sm whitespace-nowrap ${
                    isStart
                      ? 'border-teal-700 bg-teal-50 text-teal-900'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <MapPin className="h-4 w-4 text-teal-700" aria-hidden="true" />
                  <span>{t.setAsStart}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onSetDestination(dept.id)}
                  className="flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-teal-700 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 sm:text-sm whitespace-nowrap"
                >
                  <Navigation className="h-4 w-4" aria-hidden="true" />
                  <span>{t.navigateHere}</span>
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Landmarks Quick List */}
      <div className="mt-6 border-t border-slate-100 pt-4">
        <h3 className="text-sm font-bold text-slate-800">{t.quickLandmarksTitle}</h3>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {landmarks.map((lm) => {
            const active = currentLocationId === lm.id;
            return (
              <button
                key={lm.id}
                type="button"
                onClick={() => onSetOrigin(lm.id)}
                className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors sm:text-sm whitespace-nowrap ${
                  active
                    ? 'border-teal-700 bg-teal-700 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:border-teal-600 hover:bg-teal-50'
                }`}
              >
                {lm.name[language]}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
