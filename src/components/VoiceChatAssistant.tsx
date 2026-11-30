import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Loader2,
  MapPin,
  Mic,
  MicOff,
  Navigation,
  Send,
  Square,
  Volume2,
} from 'lucide-react';
import {
  getDepartments,
  getLandmarks,
  getNodeById,
  getSelectableLocations,
  type LanguageCode,
} from '../data/hospitalMap.ts';
import { UI_TRANSLATIONS } from '../data/translations.ts';
import type { ChatMessage } from '../types/voicecare.ts';

interface VoiceChatAssistantProps {
  language: LanguageCode;
  currentLocationId: string | null;
  destinationId: string | null;
  messages: ChatMessage[];
  isLoadingReply: boolean;
  errorBanner: string | null;
  isListening: boolean;
  isTranscribing: boolean;
  interimTranscript: string;
  isSpeaking: boolean;
  micError: string | null;
  largeText: boolean;
  highContrast: boolean;
  onSelectOrigin: (id: string) => void;
  onSelectDestination: (id: string) => void;
  onSendMessage: (text: string) => void;
  onMicToggle: () => void;
  onSpeakText: (text: string) => void;
  onStopSpeaking: () => void;
  onDismissError: () => void;
}

export function VoiceChatAssistant({
  language,
  currentLocationId,
  destinationId,
  messages,
  isLoadingReply,
  errorBanner,
  isListening,
  isTranscribing,
  interimTranscript,
  isSpeaking,
  micError,
  largeText,
  highContrast,
  onSelectOrigin,
  onSelectDestination,
  onSendMessage,
  onMicToggle,
  onSpeakText,
  onStopSpeaking,
  onDismissError,
}: VoiceChatAssistantProps) {
  const t = UI_TRANSLATIONS[language];
  const [draft, setDraft] = useState('');
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  const landmarks = getLandmarks();
  const departments = getDepartments();
  const allLocations = getSelectableLocations();

  const currentLocNode = currentLocationId ? getNodeById(currentLocationId) : null;
  const destNode = destinationId ? getNodeById(destinationId) : null;

  const needsLocationPrompt = !currentLocationId;

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isLoadingReply]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoadingReply) return;
    setDraft('');
    onSendMessage(trimmed);
  };

  const lastAssistantMsg = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant');

  const suggestions =
    lastAssistantMsg?.suggestions && lastAssistantMsg.suggestions.length > 0
      ? lastAssistantMsg.suggestions
      : t.followUpSuggestions;

  return (
    <section
      aria-label={t.chatTitle}
      className={`flex flex-col rounded-2xl bg-white ${
        highContrast ? 'border-2 border-slate-900' : 'border border-slate-200'
      }`}
    >
      {/* Origin & Destination Quick Selectors */}
      <div className="border-b border-slate-100 p-4 sm:p-5">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {/* Current Location Selector */}
          <div>
            <label
              htmlFor="origin-select"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 sm:text-sm"
            >
              <MapPin className="h-4 w-4 text-teal-700" aria-hidden="true" />
              <span>{t.currentLocationLabel}</span>
            </label>
            <select
              id="origin-select"
              value={currentLocationId ?? ''}
              onChange={(e) => {
                if (e.target.value) onSelectOrigin(e.target.value);
              }}
              className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                currentLocNode
                  ? 'border-teal-600 bg-teal-50/70 text-teal-950'
                  : 'border-amber-400 bg-amber-50/60 text-slate-900'
              } ${largeText ? 'text-base' : 'text-sm'}`}
            >
              <option value="">{t.selectLocationPlaceholder}</option>
              {allLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name[language]} ({loc.code})
                </option>
              ))}
            </select>
          </div>

          {/* Destination Department Selector */}
          <div>
            <label
              htmlFor="destination-select"
              className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-600 sm:text-sm"
            >
              <Navigation className="h-4 w-4 text-slate-700" aria-hidden="true" />
              <span>{t.destinationLabel}</span>
            </label>
            <select
              id="destination-select"
              value={destinationId ?? ''}
              onChange={(e) => {
                if (e.target.value) onSelectDestination(e.target.value);
              }}
              className={`min-h-[48px] w-full rounded-xl border px-3.5 py-2.5 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 ${
                destNode
                  ? 'border-slate-900 bg-slate-50 text-slate-900'
                  : 'border-slate-300 bg-white text-slate-900'
              } ${largeText ? 'text-base' : 'text-sm'}`}
            >
              <option value="">{t.selectDestinationPlaceholder}</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name[language]} ({dept.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Location-First Landmark Prompt when current location is unknown */}
        {needsLocationPrompt && (
          <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/80 p-3.5">
            <div className="text-sm font-bold text-slate-900">
              {t.locationPromptTitle}
            </div>
            <p className="mt-0.5 text-xs text-slate-700 sm:text-sm">
              {t.locationPromptBody}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {landmarks.slice(0, 5).map((lm) => (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => onSelectOrigin(lm.id)}
                  className="min-h-[42px] rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:border-teal-600 hover:bg-teal-50 hover:text-teal-900 sm:text-sm whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                >
                  {lm.name[language]}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Chat Conversation Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3 sm:px-5">
        <h2 className={`font-bold text-slate-900 ${largeText ? 'text-lg' : 'text-base'}`}>
          {t.chatTitle}
        </h2>
        {isSpeaking && (
          <button
            type="button"
            onClick={onStopSpeaking}
            className="flex min-h-[36px] items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0"
          >
            <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>{t.stopVoice}</span>
          </button>
        )}
      </div>

      {/* Chat Transcript Area */}
      <div
        className="max-h-[360px] min-h-[240px] flex-1 space-y-3 overflow-y-auto p-4 sm:p-5"
        aria-live="polite"
      >
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[90%] rounded-2xl px-4 py-3 leading-relaxed ${
                  isUser
                    ? 'bg-teal-700 text-white'
                    : 'border border-slate-200 bg-slate-50 text-slate-900'
                } ${largeText ? 'text-base sm:text-lg' : 'text-sm sm:text-base'}`}
              >
                <p className="whitespace-pre-line">{msg.text}</p>
                {!isUser && (
                  <div className="mt-2 flex items-center justify-end border-t border-slate-200/70 pt-2">
                    <button
                      type="button"
                      onClick={() => onSpeakText(msg.text)}
                      className="flex min-h-[36px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-teal-700" aria-hidden="true" />
                      <span>{t.listenStep}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isLoadingReply && (
          <div className="flex items-start">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600">
              <Loader2 className="h-4 w-4 animate-spin text-teal-700" aria-hidden="true" />
              <span>{t.thinkingLabel}</span>
            </div>
          </div>
        )}

        <div ref={scrollEndRef} />
      </div>

      {/* Error / Mic Permission Notice */}
      {(errorBanner || micError) && (
        <div
          role="alert"
          className="mx-4 mb-3 flex items-start justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-900 sm:mx-5 sm:text-sm"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
            <span>{micError || `${t.errorPrefix} ${errorBanner}`}</span>
          </div>
          <button
            type="button"
            onClick={onDismissError}
            className="text-xs font-semibold text-red-800 underline shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Quick Follow-Up Suggestions */}
      {suggestions.length > 0 && (
        <div className="border-t border-slate-100 px-4 py-2.5 sm:px-5">
          <div className="flex flex-wrap gap-2">
            {suggestions.map((q) => (
              <button
                key={q}
                type="button"
                disabled={isLoadingReply}
                onClick={() => onSendMessage(q)}
                className="min-h-[40px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-left text-xs font-medium text-slate-700 transition-colors hover:border-teal-600 hover:bg-teal-50 hover:text-teal-900 disabled:opacity-50 sm:text-sm"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Large Accessible Voice Microphone + Text Input Bar */}
      <div className="border-t border-slate-200 bg-slate-50/60 p-4 sm:p-5">
        {isListening && interimTranscript && (
          <div
            aria-live="polite"
            className="mb-2.5 rounded-xl border border-teal-300 bg-teal-50 px-3.5 py-2 text-sm text-teal-950"
          >
            <span className="font-semibold">{t.liveTranscriptLabel} </span>
            <span>{interimTranscript}</span>
          </div>
        )}

        <button
          type="button"
          onClick={onMicToggle}
          disabled={isTranscribing || isLoadingReply}
          className={`mb-3 flex min-h-[56px] w-full items-center justify-center gap-3 rounded-xl px-5 py-3 text-base font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600 disabled:opacity-60 ${
            isListening
              ? 'bg-red-600 text-white hover:bg-red-700'
              : isTranscribing
                ? 'bg-slate-800 text-white'
                : highContrast
                  ? 'bg-slate-950 text-white hover:bg-slate-800'
                  : 'bg-teal-700 text-white hover:bg-teal-800'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="h-5 w-5" aria-hidden="true" />
              <span>{t.micListening}</span>
            </>
          ) : isTranscribing ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              <span>{t.micTranscribing}</span>
            </>
          ) : (
            <>
              <Mic className="h-5 w-5" aria-hidden="true" />
              <span>{t.micTapToSpeak}</span>
            </>
          )}
        </button>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t.chatPlaceholder}
            aria-label={t.chatPlaceholder}
            className={`min-h-[48px] flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none ${
              largeText ? 'text-base' : 'text-sm sm:text-base'
            }`}
          />
          <button
            type="submit"
            disabled={!draft.trim() || isLoadingReply}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{t.sendBtn}</span>
          </button>
        </form>
      </div>
    </section>
  );
}
