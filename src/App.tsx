import { useCallback, useEffect, useState } from 'react';
import {
  Accessibility,
  Building2,
  Contrast,
  Globe,
  Info,
  ListChecks,
  MessageSquare,
  Plus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DepartmentsDirectory } from './components/DepartmentsDirectory.tsx';
import { HospitalFloorMap } from './components/HospitalFloorMap.tsx';
import { LanguageOnboardingModal } from './components/LanguageOnboardingModal.tsx';
import { RouteStepsPanel } from './components/RouteStepsPanel.tsx';
import { VoiceChatAssistant } from './components/VoiceChatAssistant.tsx';
import {
  computeHospitalRoute,
  getNodeById,
  type FloorId,
  type LanguageCode,
} from './data/hospitalMap.ts';
import { LANGUAGE_OPTIONS, UI_TRANSLATIONS } from './data/translations.ts';
import { useSpeechEngine } from './hooks/useSpeechEngine.ts';
import type {
  ChatMessage,
  MobileWorkspaceTab,
  VisitorSession,
} from './types/voicecare.ts';

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `vc-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `vc-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function createVisitorSession(
  labelNumber: number,
  language: LanguageCode = 'en',
  languageConfirmed = false
): VisitorSession {
  const t = UI_TRANSLATIONS[language];
  return {
    sessionId: generateSessionId(),
    labelNumber,
    language,
    languageConfirmed,
    currentLocationId: null,
    destinationId: null,
    activeFloor: 'ground',
    route: null,
    messages: [
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: t.welcomeChatGreeting,
        timestamp: Date.now(),
        suggestions: t.followUpSuggestions,
      },
    ],
  };
}

function buildLocationAskText(destName: string, lang: LanguageCode): string {
  if (lang === 'hi') {
    return `${destName} तक सही रास्ता बताने से पहले, कृपया बताएं कि आप अभी कहाँ खड़े हैं या आपके सबसे नज़दीक कौन सा स्थान है (जैसे मुख्य प्रवेश द्वार या स्वागत डेस्क)?`;
  }
  if (lang === 'kn') {
    return `${destName} ಗೆ ಸರಿಯಾದ ಮಾರ್ಗವನ್ನು ತಿಳಿಸುವ ಮೊದಲು, ದಯವಿಟ್ಟು ನೀವು ಈಗ ಎಲ್ಲಿದ್ದೀರಿ ಅಥವಾ ನಿಮ್ಮ ಹತ್ತಿರವಿರುವ ಸ್ಥಳ ಯಾವುದು (ಉದಾಹರಣೆಗೆ ಮುಖ್ಯ ಪ್ರವೇಶದ್ವಾರ ಅಥವಾ ಸ್ವಾಗತ ಕೇಂದ್ರ) ಎಂದು ತಿಳಿಸಿ?`;
  }
  return `Before I guide you to ${destName}, could you tell me where you are right now or tap your nearest landmark (such as Main Entrance or Reception)?`;
}

const TAB_SESSIONS_KEY = 'voicecare_tab_sessions_v1';

function loadInitialSessions(): VisitorSession[] {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.sessionStorage.getItem(TAB_SESSIONS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as VisitorSession[];
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]?.sessionId) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage read issues
    }
  }
  return [createVisitorSession(1, 'en', false)];
}

export default function App() {
  const [sessions, setSessions] = useState<VisitorSession[]>(loadInitialSessions);
  const [activeSessionIndex, setActiveSessionIndex] = useState(0);
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(
    () => !(loadInitialSessions()[0]?.languageConfirmed ?? false)
  );
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileWorkspaceTab>('assistant');
  const [loadingBySession, setLoadingBySession] = useState<Record<string, boolean>>({});
  const [errorBySession, setErrorBySession] = useState<Record<string, string | null>>({});

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(TAB_SESSIONS_KEY, JSON.stringify(sessions));
    } catch {
      // Ignore quota errors
    }
  }, [sessions]);

  const activeSession = sessions[activeSessionIndex] ?? sessions[0];
  const lang = activeSession.language;
  const t = UI_TRANSLATIONS[lang];

  const {
    isSpeaking,
    isListening,
    isTranscribing,
    interimTranscript,
    micError,
    clearMicError,
    speakText,
    stopSpeaking,
    startListening,
    stopListening,
  } = useSpeechEngine();

  const updateActiveSession = useCallback(
    (updater: (prev: VisitorSession) => VisitorSession) => {
      setSessions((prevList) =>
        prevList.map((s, idx) => (idx === activeSessionIndex ? updater(s) : s))
      );
    },
    [activeSessionIndex]
  );

  const syncSessionToServer = useCallback(
    async (
      sessionId: string,
      payload: {
        language?: LanguageCode;
        currentLocationId?: string | null;
        destinationId?: string | null;
        reset?: boolean;
      }
    ) => {
      try {
        await fetch('/api/session/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, ...payload }),
        });
      } catch {
        // Non-blocking sync
      }
    },
    []
  );

  // Sync language change for the active visitor only
  const handleSelectLanguage = useCallback(
    (newLang: LanguageCode) => {
      stopSpeaking();
      const nextT = UI_TRANSLATIONS[newLang];
      updateActiveSession((prev) => {
        const nextRoute =
          prev.currentLocationId && prev.destinationId
            ? computeHospitalRoute(prev.currentLocationId, prev.destinationId, newLang)
            : null;
        const shouldReplaceGreeting =
          prev.messages.length === 1 && prev.messages[0].role === 'assistant';
        const nextMessages: ChatMessage[] = shouldReplaceGreeting
          ? [
              {
                ...prev.messages[0],
                text: nextT.welcomeChatGreeting,
                suggestions: nextT.followUpSuggestions,
              },
            ]
          : prev.messages;

        return {
          ...prev,
          language: newLang,
          route: nextRoute,
          messages: nextMessages,
        };
      });
      void syncSessionToServer(activeSession.sessionId, { language: newLang });
    },
    [activeSession.sessionId, stopSpeaking, syncSessionToServer, updateActiveSession]
  );

  const handleConfirmLanguage = useCallback(() => {
    updateActiveSession((prev) => ({
      ...prev,
      languageConfirmed: true,
    }));
    setIsLanguageModalOpen(false);
    if (autoSpeak && activeSession.messages.length === 1) {
      void speakText(t.welcomeChatGreeting, lang);
    }
  }, [activeSession.messages.length, autoSpeak, lang, speakText, t.welcomeChatGreeting, updateActiveSession]);

  // Add a new independent visitor session
  const handleAddVisitor = useCallback(() => {
    stopSpeaking();
    stopListening();
    const nextNumber = sessions.length + 1;
    const newSession = createVisitorSession(nextNumber, 'en', false);
    setSessions((prev) => [...prev, newSession]);
    setActiveSessionIndex(sessions.length);
    setIsLanguageModalOpen(true);
  }, [sessions.length, stopListening, stopSpeaking]);

  const handleSwitchVisitor = useCallback(
    (index: number) => {
      if (index === activeSessionIndex) return;
      stopSpeaking();
      stopListening();
      clearMicError();
      setActiveSessionIndex(index);
      const target = sessions[index];
      if (target && !target.languageConfirmed) {
        setIsLanguageModalOpen(true);
      } else {
        setIsLanguageModalOpen(false);
      }
    },
    [activeSessionIndex, clearMicError, sessions, stopListening, stopSpeaking]
  );

  const handleRemoveVisitor = useCallback(
    (index: number) => {
      if (sessions.length <= 1) return;
      stopSpeaking();
      stopListening();
      clearMicError();
      setSessions((prev) => prev.filter((_, idx) => idx !== index));
      setActiveSessionIndex((curr) => {
        if (curr === index) return Math.max(0, index - 1);
        if (curr > index) return curr - 1;
        return curr;
      });
    },
    [clearMicError, sessions.length, stopListening, stopSpeaking]
  );

  // Set Origin (Current Location) for active visitor
  const handleSetOrigin = useCallback(
    (originId: string) => {
      const originNode = getNodeById(originId);
      if (!originNode) return;

      const currentLang = activeSession.language;
      const currentDestId = activeSession.destinationId;
      const nextRoute = currentDestId
        ? computeHospitalRoute(originId, currentDestId, currentLang)
        : null;

      const spokenMsg = nextRoute
        ? nextRoute.spokenSummary
        : currentLang === 'hi'
          ? `आपका वर्तमान स्थान "${originNode.name.hi}" सेट हो गया है। अब आप किस विभाग में जाना चाहते हैं?`
          : currentLang === 'kn'
            ? `ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳ "${originNode.name.kn}" ಎಂದು ಆಯ್ಕೆಯಾಗಿದೆ. ಈಗ ನೀವು ಯಾವ ವಿಭಾಗಕ್ಕೆ ಹೋಗಬೇಕು?`
            : `Your current location is set to ${originNode.name.en}. Which department would you like to visit?`;

      updateActiveSession((prev) => ({
        ...prev,
        currentLocationId: originId,
        activeFloor: originNode.floor,
        route: nextRoute,
        messages: [
          ...prev.messages,
          {
            id: `${nextRoute ? 'route' : 'loc'}-${Date.now()}`,
            role: 'assistant',
            text: spokenMsg,
            timestamp: Date.now(),
          },
        ],
      }));

      void syncSessionToServer(activeSession.sessionId, {
        currentLocationId: originId,
      });

      if (autoSpeak && spokenMsg) {
        void speakText(spokenMsg, currentLang);
      }
    },
    [
      activeSession.destinationId,
      activeSession.language,
      activeSession.sessionId,
      autoSpeak,
      speakText,
      syncSessionToServer,
      updateActiveSession,
    ]
  );

  // Set Destination for active visitor (asks for location first if unknown!)
  const handleSetDestination = useCallback(
    (destId: string) => {
      const destNode = getNodeById(destId);
      if (!destNode) return;

      const currentLang = activeSession.language;
      const originId = activeSession.currentLocationId;

      if (!originId) {
        const askText = buildLocationAskText(destNode.name[currentLang], currentLang);
        updateActiveSession((prev) => ({
          ...prev,
          destinationId: destId,
          activeFloor: destNode.floor,
          route: null,
          messages: [
            ...prev.messages,
            {
              id: `ask-loc-${Date.now()}`,
              role: 'assistant',
              text: askText,
              timestamp: Date.now(),
              needsOrigin: true,
            },
          ],
        }));

        void syncSessionToServer(activeSession.sessionId, {
          destinationId: destId,
        });

        if (autoSpeak) {
          void speakText(askText, currentLang);
        }
        return;
      }

      const nextRoute = computeHospitalRoute(originId, destId, currentLang);
      const startNode = getNodeById(originId);

      updateActiveSession((prev) => ({
        ...prev,
        destinationId: destId,
        activeFloor: startNode?.floor ?? destNode.floor,
        route: nextRoute,
        messages: nextRoute
          ? [
              ...prev.messages,
              {
                id: `route-${Date.now()}`,
                role: 'assistant',
                text: nextRoute.spokenSummary,
                timestamp: Date.now(),
              },
            ]
          : prev.messages,
      }));

      void syncSessionToServer(activeSession.sessionId, {
        destinationId: destId,
      });

      if (autoSpeak && nextRoute) {
        void speakText(nextRoute.spokenSummary, currentLang);
      }
    },
    [
      activeSession.currentLocationId,
      activeSession.language,
      activeSession.sessionId,
      autoSpeak,
      speakText,
      syncSessionToServer,
      updateActiveSession,
    ]
  );

  const handleClearRoute = useCallback(() => {
    stopSpeaking();
    updateActiveSession((prev) => ({
      ...prev,
      currentLocationId: null,
      destinationId: null,
      route: null,
      activeFloor: 'ground',
    }));
    void syncSessionToServer(activeSession.sessionId, {
      currentLocationId: null,
      destinationId: null,
    });
  }, [activeSession.sessionId, stopSpeaking, syncSessionToServer, updateActiveSession]);

  // Send Voice/Text Chat Message to Gemini Navigation Backend
  const handleSendMessage = useCallback(
    async (text: string) => {
      const targetSessionId = activeSession.sessionId;
      const targetLang = activeSession.language;
      const targetOrigin = activeSession.currentLocationId;
      const targetDest = activeSession.destinationId;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text,
        timestamp: Date.now(),
      };

      setErrorBySession((prev) => ({ ...prev, [targetSessionId]: null }));
      setLoadingBySession((prev) => ({ ...prev, [targetSessionId]: true }));

      setSessions((prevList) =>
        prevList.map((s) =>
          s.sessionId === targetSessionId
            ? { ...s, messages: [...s.messages, userMsg] }
            : s
        )
      );

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: targetSessionId,
            message: text,
            language: targetLang,
            currentLocationId: targetOrigin,
            destinationId: targetDest,
          }),
        });

        const data = (await res.json()) as {
          error?: string;
          reply?: string;
          originId?: string | null;
          destinationId?: string | null;
          needsOrigin?: boolean;
          route?: VisitorSession['route'];
          followUpSuggestions?: string[];
        };

        if (!res.ok) {
          throw new Error(data.error || 'Server returned an error.');
        }

        const assistantMsg: ChatMessage = {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || '',
          timestamp: Date.now(),
          needsOrigin: data.needsOrigin,
          suggestions: data.followUpSuggestions,
        };

        setSessions((prevList) =>
          prevList.map((s) => {
            if (s.sessionId !== targetSessionId) return s;
            const originNode = data.originId ? getNodeById(data.originId) : null;
            const destNode = data.destinationId ? getNodeById(data.destinationId) : null;
            return {
              ...s,
              currentLocationId: data.originId ?? s.currentLocationId,
              destinationId: data.destinationId ?? s.destinationId,
              route: data.route ?? s.route,
              activeFloor: originNode?.floor ?? destNode?.floor ?? s.activeFloor,
              messages: [...s.messages, assistantMsg],
            };
          })
        );

        if (autoSpeak && assistantMsg.text) {
          void speakText(assistantMsg.text, targetLang);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Request failed.';
        setErrorBySession((prev) => ({ ...prev, [targetSessionId]: msg }));
      } finally {
        setLoadingBySession((prev) => ({ ...prev, [targetSessionId]: false }));
      }
    },
    [
      activeSession.currentLocationId,
      activeSession.destinationId,
      activeSession.language,
      activeSession.sessionId,
      autoSpeak,
      speakText,
    ]
  );

  const handleMicToggle = useCallback(() => {
    void startListening(
      lang,
      (transcript) => {
        void handleSendMessage(transcript);
      },
      t.micPermissionError,
      t.noSpeechDetected
    );
  }, [handleSendMessage, lang, startListening, t.micPermissionError, t.noSpeechDetected]);

  const handleFloorChange = useCallback(
    (floor: FloorId) => {
      updateActiveSession((prev) => ({ ...prev, activeFloor: floor }));
    },
    [updateActiveSession]
  );

  // Stop speech when browser tab unmounts
  useEffect(() => {
    return () => stopSpeaking();
  }, [stopSpeaking]);

  const currentLangOption =
    LANGUAGE_OPTIONS.find((o) => o.code === lang) ?? LANGUAGE_OPTIONS[0];
  const isLoadingReply = Boolean(loadingBySession[activeSession.sessionId]);
  const sessionError = errorBySession[activeSession.sessionId] ?? null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6">
          {/* Zone 1: Brand Wordmark (Single Text Element) */}
          <a
            href="#top"
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0 sm:text-xl"
          >
            VoiceCare
          </a>

          {/* Zone 2: Clean Single-Line Nav Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex"
          >
            <a
              href="#assistant-panel"
              className="transition-colors hover:text-teal-700 hover:underline whitespace-nowrap shrink-0"
            >
              {t.tabAssistant}
            </a>
            <a
              href="#hospital-map"
              className="transition-colors hover:text-teal-700 hover:underline whitespace-nowrap shrink-0"
            >
              {t.tabMap}
            </a>
            <a
              href="#departments-directory"
              className="transition-colors hover:text-teal-700 hover:underline whitespace-nowrap shrink-0"
            >
              {t.tabDepartments}
            </a>
          </nav>

          {/* Zone 3: Single Primary Action (Language Switcher) */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setIsLanguageModalOpen(true)}
              className="flex min-h-[40px] items-center gap-2 rounded-xl bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 sm:text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span>{currentLangOption.nativeName}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main
        id="top"
        className="mx-auto max-w-7xl px-4 pb-24 pt-4 sm:px-6 lg:pb-10 lg:pt-6"
      >
        {/* Sample Hospital Map Disclaimer + Workspace Controls Toolbar */}
        <div className="mb-5 space-y-3">
          {/* Clear Sample Map Demonstration Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3">
            <div className="flex items-start gap-2.5 text-xs text-slate-700 sm:text-sm">
              <Info
                className="mt-0.5 h-4 w-4 shrink-0 text-teal-700"
                aria-hidden="true"
              />
              <div>
                <span className="font-bold text-slate-900">
                  {t.sampleDisclaimerTitle}:{' '}
                </span>
                <span>{t.sampleDisclaimerText}</span>
              </div>
            </div>

            {/* Accessibility & Audio Toggles */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-pressed={autoSpeak}
                onClick={() => {
                  if (autoSpeak) stopSpeaking();
                  setAutoSpeak((v) => !v);
                }}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  autoSpeak
                    ? 'border-teal-700 bg-teal-50 text-teal-900'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {autoSpeak ? (
                  <Volume2 className="h-4 w-4 text-teal-700" aria-hidden="true" />
                ) : (
                  <VolumeX className="h-4 w-4 text-slate-500" aria-hidden="true" />
                )}
                <span>{t.autoSpeak}</span>
              </button>

              <button
                type="button"
                aria-pressed={largeText}
                onClick={() => setLargeText((v) => !v)}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  largeText
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Accessibility className="h-4 w-4" aria-hidden="true" />
                <span>{t.largeText}</span>
              </button>

              <button
                type="button"
                aria-pressed={highContrast}
                onClick={() => setHighContrast((v) => !v)}
                className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  highContrast
                    ? 'border-slate-950 bg-slate-950 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <Contrast className="h-4 w-4" aria-hidden="true" />
                <span>{t.highContrast}</span>
              </button>
            </div>
          </div>

          {/* Multi-User Independent Visitor Sessions Switcher */}
          <div
            className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white px-4 py-3 ${
              highContrast ? 'border-2 border-slate-900' : 'border border-slate-200'
            }`}
          >
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-700 sm:text-sm">
                <Users className="h-4 w-4 text-teal-700" aria-hidden="true" />
                <span>{t.visitorSessionsTitle}:</span>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {sessions.map((s, idx) => {
                  const isActive = idx === activeSessionIndex;
                  const sLang =
                    LANGUAGE_OPTIONS.find((l) => l.code === s.language)
                      ?.nativeName ?? 'EN';
                  return (
                    <div
                      key={s.sessionId}
                      className={`inline-flex items-center rounded-xl border transition-colors ${
                        isActive
                          ? highContrast
                            ? 'border-slate-950 bg-slate-950 text-white'
                            : 'border-teal-700 bg-teal-700 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleSwitchVisitor(idx)}
                        className="min-h-[40px] px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 sm:text-sm"
                      >
                        {t.visitorPrefix} {s.labelNumber} · {sLang} ·{' '}
                        <span className="font-mono-tabular opacity-85">
                          {s.sessionId}
                        </span>
                      </button>
                      {sessions.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveVisitor(idx)}
                          aria-label={`${t.removeVisitor} ${t.visitorPrefix} ${s.labelNumber}`}
                          className="flex min-h-[40px] min-w-[36px] items-center justify-center pr-2 opacity-80 hover:opacity-100"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  );
                })}

                <button
                  type="button"
                  onClick={handleAddVisitor}
                  className="flex min-h-[40px] items-center gap-1 rounded-xl border border-dashed border-teal-600 bg-teal-50/50 px-3 py-1.5 text-xs font-semibold text-teal-800 transition-colors hover:bg-teal-50 whitespace-nowrap shrink-0 sm:text-sm"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>{t.addVisitor}</span>
                </button>
              </div>
            </div>

            <p className="text-xs text-slate-600">{t.independentNotice}</p>
          </div>
        </div>

        {/* Desktop 2-Column Workspace / Mobile Tabbed Workspace */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
          {/* Right/Primary Column on Mobile First, Left Column on Desktop: Map + Directions */}
          <div
            className={`space-y-6 lg:col-span-7 ${
              mobileTab === 'assistant' ? 'hidden lg:block' : 'block'
            }`}
          >
            <div
              id="hospital-map"
              className={mobileTab === 'map' ? 'block' : 'hidden lg:block'}
            >
              <HospitalFloorMap
                language={lang}
                activeFloor={activeSession.activeFloor}
                onFloorChange={handleFloorChange}
                currentLocationId={activeSession.currentLocationId}
                destinationId={activeSession.destinationId}
                route={activeSession.route}
                onSetOrigin={handleSetOrigin}
                onSetDestination={handleSetDestination}
                largeText={largeText}
                highContrast={highContrast}
              />
            </div>

            {activeSession.route && (
              <div className={mobileTab === 'map' ? 'block' : 'hidden lg:block'}>
                <RouteStepsPanel
                  language={lang}
                  route={activeSession.route}
                  isSpeaking={isSpeaking}
                  onSpeakText={(txt) => void speakText(txt, lang)}
                  onStopSpeaking={stopSpeaking}
                  onClearRoute={handleClearRoute}
                  largeText={largeText}
                  highContrast={highContrast}
                />
              </div>
            )}

            <div
              id="departments-directory"
              className={mobileTab === 'departments' ? 'block' : 'hidden lg:block'}
            >
              <DepartmentsDirectory
                language={lang}
                currentLocationId={activeSession.currentLocationId}
                destinationId={activeSession.destinationId}
                onSetOrigin={(id) => {
                  handleSetOrigin(id);
                  setMobileTab('assistant');
                }}
                onSetDestination={(id) => {
                  handleSetDestination(id);
                  setMobileTab('assistant');
                }}
                largeText={largeText}
                highContrast={highContrast}
              />
            </div>
          </div>

          {/* Voice & Chat Assistant Column (Sticky on Desktop) */}
          <div
            id="assistant-panel"
            className={`space-y-6 lg:sticky lg:top-20 lg:col-span-5 ${
              mobileTab === 'assistant' ? 'block' : 'hidden lg:block'
            }`}
          >
            <VoiceChatAssistant
              language={lang}
              currentLocationId={activeSession.currentLocationId}
              destinationId={activeSession.destinationId}
              messages={activeSession.messages}
              isLoadingReply={isLoadingReply}
              errorBanner={sessionError}
              isListening={isListening}
              isTranscribing={isTranscribing}
              interimTranscript={interimTranscript}
              isSpeaking={isSpeaking}
              micError={micError}
              largeText={largeText}
              highContrast={highContrast}
              onSelectOrigin={handleSetOrigin}
              onSelectDestination={handleSetDestination}
              onSendMessage={(txt) => void handleSendMessage(txt)}
              onMicToggle={handleMicToggle}
              onSpeakText={(txt) => void speakText(txt, lang)}
              onStopSpeaking={stopSpeaking}
              onDismissError={() => {
                clearMicError();
                setErrorBySession((prev) => ({
                  ...prev,
                  [activeSession.sessionId]: null,
                }));
              }}
            />

            {/* Show compact step-by-step route on Mobile right inside Assistant tab when route is active */}
            {activeSession.route && (
              <div className="lg:hidden">
                <RouteStepsPanel
                  language={lang}
                  route={activeSession.route}
                  isSpeaking={isSpeaking}
                  onSpeakText={(txt) => void speakText(txt, lang)}
                  onStopSpeaking={stopSpeaking}
                  onClearRoute={handleClearRoute}
                  largeText={largeText}
                  highContrast={highContrast}
                />
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (56px height, keeps sticky <= 15%) */}
      <nav
        aria-label="Mobile workspace views"
        className="fixed bottom-0 left-0 right-0 z-40 grid h-14 grid-cols-3 border-t border-slate-200 bg-white/95 backdrop-blur-xs lg:hidden"
      >
        <button
          type="button"
          onClick={() => setMobileTab('assistant')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            mobileTab === 'assistant' ? 'text-teal-700' : 'text-slate-600'
          }`}
        >
          <MessageSquare className="h-5 w-5" aria-hidden="true" />
          <span className="truncate max-w-[100px]">{t.tabAssistant}</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('map')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            mobileTab === 'map' ? 'text-teal-700' : 'text-slate-600'
          }`}
        >
          <Building2 className="h-5 w-5" aria-hidden="true" />
          <span className="truncate max-w-[100px]">{t.tabMap}</span>
        </button>

        <button
          type="button"
          onClick={() => setMobileTab('departments')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-semibold transition-colors ${
            mobileTab === 'departments' ? 'text-teal-700' : 'text-slate-600'
          }`}
        >
          <ListChecks className="h-5 w-5" aria-hidden="true" />
          <span className="truncate max-w-[100px]">{t.tabDepartments}</span>
        </button>
      </nav>

      {/* Language Selection Modal (First use & Change anytime) */}
      <LanguageOnboardingModal
        isOpen={isLanguageModalOpen}
        selectedLanguage={lang}
        isFirstVisit={!activeSession.languageConfirmed}
        onSelectLanguage={handleSelectLanguage}
        onConfirm={handleConfirmLanguage}
        onClose={() => setIsLanguageModalOpen(false)}
      />
    </div>
  );
}
