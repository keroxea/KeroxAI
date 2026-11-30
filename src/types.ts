/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Persona {
  id: string;
  name: string;
  description: string;
  systemInstruction: string;
  temperature: number;
  avatarEmoji: string;
  createdAt: number;
}

export interface Message {
  role: 'user' | 'model';
  content: string;
  timestamp: number;
  animate?: boolean;
  sentiment?: string;
  strategySelected?: string;
  reasoningSteps?: string[];
}

export interface ChatSession {
  id: string;
  name: string;
  personaId: string;
  messages: Message[];
  timestamp: number;
}

export interface SpecialQuery {
  id: string;
  pattern: string;
  response: string;
  isActive?: boolean;
}

