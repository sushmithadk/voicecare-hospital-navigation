import type { ComputedRoute, FloorId, LanguageCode } from '../data/hospitalMap.ts';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  needsOrigin?: boolean;
  suggestions?: string[];
}

export interface VisitorSession {
  sessionId: string;
  labelNumber: number;
  language: LanguageCode;
  languageConfirmed: boolean;
  currentLocationId: string | null;
  destinationId: string | null;
  activeFloor: FloorId;
  route: ComputedRoute | null;
  messages: ChatMessage[];
}

export type MobileWorkspaceTab = 'assistant' | 'map' | 'departments';
