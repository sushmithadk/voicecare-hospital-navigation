import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  computeHospitalRoute,
  getHospitalKnowledgeSummary,
  getNodeById,
  HOSPITAL_NODES,
  type ComputedRoute,
  type LanguageCode,
} from './src/data/hospitalMap.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

interface ChatTurn {
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
}

interface VisitorSessionState {
  sessionId: string;
  language: LanguageCode;
  currentLocationId: string | null;
  destinationId: string | null;
  history: ChatTurn[];
  updatedAt: number;
}

const sessions = new Map<string, VisitorSessionState>();

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const message = err instanceof Error ? err.message : String(err);
      const isTransient =
        message.includes('503') ||
        message.includes('UNAVAILABLE') ||
        message.includes('429');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 400 * attempt));
    }
  }
  throw lastErr;
}

function getOrCreateSession(sessionId: string, language: LanguageCode = 'en'): VisitorSessionState {
  const existing = sessions.get(sessionId);
  if (existing) {
    return existing;
  }
  const created: VisitorSessionState = {
    sessionId,
    language,
    currentLocationId: null,
    destinationId: null,
    history: [],
    updatedAt: Date.now(),
  };
  sessions.set(sessionId, created);
  return created;
}

function isValidNodeId(id: string | null | undefined): id is string {
  if (!id) return false;
  const node = getNodeById(id);
  return Boolean(node && node.kind !== 'corridor');
}

function languageLabel(lang: LanguageCode): string {
  if (lang === 'hi') return 'Hindi (हिन्दी, Devanagari script)';
  if (lang === 'kn') return 'Kannada (ಕನ್ನಡ, Kannada script)';
  return 'English';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'ok',
      activeSessions: sessions.size,
    });
  });

  // Sync or inspect an independent visitor session
  app.post('/api/session/sync', (req, res) => {
    const { sessionId, language, currentLocationId, destinationId, reset } = req.body as {
      sessionId?: string;
      language?: LanguageCode;
      currentLocationId?: string | null;
      destinationId?: string | null;
      reset?: boolean;
    };

    if (!sessionId || typeof sessionId !== 'string') {
      res.status(400).json({ error: 'sessionId is required.' });
      return;
    }

    const session = getOrCreateSession(sessionId, language ?? 'en');
    if (reset) {
      session.currentLocationId = null;
      session.destinationId = null;
      session.history = [];
    }
    if (language === 'en' || language === 'hi' || language === 'kn') {
      session.language = language;
    }
    if (currentLocationId !== undefined) {
      session.currentLocationId = isValidNodeId(currentLocationId) ? currentLocationId : null;
    }
    if (destinationId !== undefined) {
      session.destinationId = isValidNodeId(destinationId) ? destinationId : null;
    }
    session.updatedAt = Date.now();

    let route: ComputedRoute | null = null;
    if (session.currentLocationId && session.destinationId) {
      route = computeHospitalRoute(
        session.currentLocationId,
        session.destinationId,
        session.language
      );
    }

    res.json({
      sessionId: session.sessionId,
      language: session.language,
      currentLocationId: session.currentLocationId,
      destinationId: session.destinationId,
      route,
    });
  });

  // Main conversational navigation endpoint (per-session isolated)
  app.post('/api/chat', async (req, res) => {
    try {
      const {
        sessionId,
        message,
        language = 'en',
        currentLocationId,
        destinationId,
      } = req.body as {
        sessionId?: string;
        message?: string;
        language?: LanguageCode;
        currentLocationId?: string | null;
        destinationId?: string | null;
      };

      if (!sessionId || typeof sessionId !== 'string') {
        res.status(400).json({ error: 'sessionId is required.' });
        return;
      }
      if (!message || typeof message !== 'string' || !message.trim()) {
        res.status(400).json({ error: 'message is required.' });
        return;
      }

      const validLang: LanguageCode =
        language === 'hi' || language === 'kn' ? language : 'en';

      const session = getOrCreateSession(sessionId, validLang);
      session.language = validLang;
      if (currentLocationId !== undefined) {
        session.currentLocationId = isValidNodeId(currentLocationId) ? currentLocationId : null;
      }
      if (destinationId !== undefined) {
        session.destinationId = isValidNodeId(destinationId) ? destinationId : null;
      }

      const validNodeIdsList = HOSPITAL_NODES.filter((n) => n.kind !== 'corridor')
        .map((n) => `${n.id} (${n.name.en} / ${n.name.hi} / ${n.name.kn})`)
        .join('\n');

      const recentHistory = session.history
        .slice(-8)
        .map((h) => `${h.role === 'user' ? 'Visitor' : 'VoiceCare'}: ${h.text}`)
        .join('\n');

      const currentLocNode = session.currentLocationId
        ? getNodeById(session.currentLocationId)
        : undefined;
      const currentDestNode = session.destinationId
        ? getNodeById(session.destinationId)
        : undefined;

      const precomputedRoute =
        session.currentLocationId && session.destinationId
          ? computeHospitalRoute(
              session.currentLocationId,
              session.destinationId,
              validLang
            )
          : null;

      const systemInstruction = `You are VoiceCare, an accessible, friendly AI Hospital Navigation Assistant for a SAMPLE hospital prototype (demonstration only).
Always respond in ${languageLabel(validLang)}.

STRICT GROUNDING RULES:
1. Only use departments, landmarks, hours, and routes from the SAMPLE HOSPITAL MAP below. Never invent real hospital buildings, rooms, or routes.
2. Valid location/department IDs:
${validNodeIdsList}

3. CURRENT VISITOR SESSION STATE:
- Selected Language: ${validLang}
- Known Current Location (originId): ${currentLocNode ? `${currentLocNode.id} (${currentLocNode.name.en})` : 'UNKNOWN'}
- Known Destination (destinationId): ${currentDestNode ? `${currentDestNode.id} (${currentDestNode.name.en})` : 'UNKNOWN'}
${
  precomputedRoute
    ? `- Active Computed Route (${precomputedRoute.totalDistanceMeters}m, ~${precomputedRoute.estimatedMinutes} min):\n${precomputedRoute.steps
        .map((s) => `  Step ${s.stepNumber}: ${s.instruction}`)
        .join('\n')}`
    : ''
}

4. CRITICAL WAYFINDING RULE:
- Extract "detectedOriginId" ONLY if the visitor explicitly states where they currently are (e.g. "I am at Main Entrance", "near reception", "by the lab", "मैं मुख्य प्रवेश द्वार पर हूँ", "ನಾನು ರಿಸೆಪ್ಷನ್ ಹತ್ತಿರ ಇದ್ದೇನೆ"). Otherwise return empty string "".
- Extract "detectedDestinationId" if the visitor asks to go to or locate a department/facility (e.g. "cardiology", "heart doctor", "ECG", "pharmacy", "medicines", "x-ray", "blood test", "chest pain" -> emergency, "दवाखाना", "ಹೃದ್ರೋಗ"). Otherwise return empty string "".
- If the visitor wants directions to a destination, AND neither their session nor their message specifies a current location ("Known Current Location" is UNKNOWN and detectedOriginId is ""), set "needsOrigin": true and POLITELY ASK them where they are right now or which landmark is nearest to them (mentioning examples like Main Entrance, Reception, or Emergency Gate) BEFORE giving step-by-step directions.
- If both origin and destination are known (or become known from this message), set "needsOrigin": false and give clear, warm, easy-to-follow guidance in ${languageLabel(validLang)} (keep it concise and accessible for speaking aloud). Note that the exact step-by-step cards will be computed and displayed automatically from the hospital map graph.
- If the visitor asks a follow-up question (e.g. opening hours, wheelchair access, what happens next, nearby restrooms/waiting lounge), answer accurately from the sample hospital facts below.

${getHospitalKnowledgeSummary()}`;

      const ai = getAiClient();
      const requestSchemaConfig = {
        type: Type.OBJECT,
        properties: {
          reply: {
            type: Type.STRING,
            description:
              'Natural, clear, accessible response in the requested language.',
          },
          detectedOriginId: {
            type: Type.STRING,
            description:
              'Exact node ID of the visitor current location if mentioned in this message, otherwise empty string.',
          },
          detectedDestinationId: {
            type: Type.STRING,
            description:
              'Exact node ID of the destination department/facility if mentioned in this message, otherwise empty string.',
          },
          needsOrigin: {
            type: Type.BOOLEAN,
            description:
              'True if destination is requested/known but visitor current location is still unknown.',
          },
          followUpSuggestions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description:
              '2 to 3 short, helpful follow-up prompts in the requested language.',
          },
        },
        required: [
          'reply',
          'detectedOriginId',
          'detectedDestinationId',
          'needsOrigin',
          'followUpSuggestions',
        ],
      };
      const chatContents = `${recentHistory ? `Recent conversation:\n${recentHistory}\n\n` : ''}Visitor message: "${message.trim()}"`;

      let response;
      try {
        response = await withRetry(
          () =>
            ai.models.generateContent({
              model: 'gemini-4-hydrogen',
              contents: chatContents,
              config: {
                systemInstruction,
                thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
                responseMimeType: 'application/json',
                responseSchema: requestSchemaConfig,
              },
            }),
          2
        );
      } catch (primaryErr) {
        const errMsg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
        const isHighDemand =
          errMsg.includes('503') || errMsg.includes('UNAVAILABLE') || errMsg.includes('429');
        if (!isHighDemand) {
          throw primaryErr;
        }
        response = await withRetry(
          () =>
            ai.models.generateContent({
              model: 'gemini-3.1-flash-lite',
              contents: chatContents,
              config: {
                systemInstruction,
                responseMimeType: 'application/json',
                responseSchema: requestSchemaConfig,
              },
            }),
          2
        );
      }

      const rawText = (response.text ?? '{}').trim();
      const parsed = JSON.parse(rawText) as {
        reply?: string;
        detectedOriginId?: string;
        detectedDestinationId?: string;
        needsOrigin?: boolean;
        followUpSuggestions?: string[];
      };

      const nextOriginId = isValidNodeId(parsed.detectedOriginId)
        ? parsed.detectedOriginId
        : session.currentLocationId;

      const nextDestinationId = isValidNodeId(parsed.detectedDestinationId)
        ? parsed.detectedDestinationId
        : session.destinationId;

      session.currentLocationId = nextOriginId ?? null;
      session.destinationId = nextDestinationId ?? null;

      let computedRoute: ComputedRoute | null = null;
      let finalReply = parsed.reply || '';
      const needsOrigin = Boolean(
        !session.currentLocationId &&
          (session.destinationId || parsed.needsOrigin)
      );

      if (session.currentLocationId && session.destinationId) {
        computedRoute = computeHospitalRoute(
          session.currentLocationId,
          session.destinationId,
          validLang
        );

        const originChanged =
          isValidNodeId(parsed.detectedOriginId) &&
          parsed.detectedOriginId !== currentLocationId;
        const destChanged =
          isValidNodeId(parsed.detectedDestinationId) &&
          parsed.detectedDestinationId !== destinationId;

        if (computedRoute && (originChanged || destChanged)) {
          finalReply = computedRoute.spokenSummary;
        }
      }

      session.history.push({
        role: 'user',
        text: message.trim(),
        timestamp: Date.now(),
      });
      session.history.push({
        role: 'assistant',
        text: finalReply,
        timestamp: Date.now(),
      });
      if (session.history.length > 20) {
        session.history = session.history.slice(-20);
      }
      session.updatedAt = Date.now();

      res.json({
        sessionId: session.sessionId,
        language: validLang,
        reply: finalReply,
        originId: session.currentLocationId,
        destinationId: session.destinationId,
        needsOrigin,
        route: computedRoute,
        followUpSuggestions: Array.isArray(parsed.followUpSuggestions)
          ? parsed.followUpSuggestions.slice(0, 3)
          : [],
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Failed to process navigation chat.';
      console.error('Error in /api/chat:', error);
      res.status(500).json({ error: msg });
    }
  });

  // Audio transcription fallback endpoint using Gemini 3.5 Transcribe
  app.post('/api/voice/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType = 'audio/webm', language = 'en' } = req.body as {
        audioBase64?: string;
        mimeType?: string;
        language?: LanguageCode;
      };

      if (!audioBase64 || typeof audioBase64 !== 'string') {
        res.status(400).json({ error: 'audioBase64 is required.' });
        return;
      }

      const validLang: LanguageCode =
        language === 'hi' || language === 'kn' ? language : 'en';

      const ai = getAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.5-transcribe',
          contents: {
            parts: [
              {
                inlineData: {
                  mimeType,
                  data: audioBase64,
                },
              },
              {
                text: `Transcribe this hospital visitor's spoken request accurately. Preferred language is ${languageLabel(validLang)}. Return only the transcribed text without extra commentary.`,
              },
            ],
          },
        })
      );

      const transcript = (response.text ?? '').trim();
      res.json({ transcript });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Audio transcription failed.';
      console.error('Error in /api/voice/transcribe:', error);
      res.status(500).json({ error: msg });
    }
  });

  // Multilingual Text-to-Speech endpoint using Gemini 3.8 Flash Lite TTS
  app.post('/api/voice/speak', async (req, res) => {
    try {
      const { text, language = 'en' } = req.body as {
        text?: string;
        language?: LanguageCode;
      };

      if (!text || typeof text !== 'string' || !text.trim()) {
        res.status(400).json({ error: 'text is required.' });
        return;
      }

      const validLang: LanguageCode =
        language === 'hi' || language === 'kn' ? language : 'en';

      const ttsPromptPrefix =
        validLang === 'hi'
          ? 'Read aloud clearly and calmly in Hindi'
          : validLang === 'kn'
            ? 'Read aloud clearly and calmly in Kannada'
            : 'Read aloud clearly and calmly in English';

      const ai = getAiClient();
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: `${ttsPromptPrefix}: ${text.trim().slice(0, 1400)}`,
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        })
      );

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        res.status(502).json({ error: 'No audio returned from speech synthesizer.' });
        return;
      }

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Speech synthesis failed.';
      console.error('Error in /api/voice/speak:', error);
      res.status(500).json({ error: msg });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`VoiceCare server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start VoiceCare server:', err);
  process.exit(1);
});
