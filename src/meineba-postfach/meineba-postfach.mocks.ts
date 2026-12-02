import { mock } from 'vitest-mock-extended';
import type { AxiosInstance } from 'axios';
import type {
  MeineBaPostfachConfig,
  PostfachMessage,
  PostfachMessageDetail,
  PostfachRecipient,
} from './meineba-postfach.types.js';

export const mockAxios = mock<AxiosInstance>();

export const mockPostfachConfig: MeineBaPostfachConfig = {
  listEndpoint: 'https://meineba-postfach.invalid/messages',
  messageEndpoint: 'https://meineba-postfach.invalid/messages',
  attachmentEndpoint: 'https://meineba-postfach.invalid/attachments',
  recipientsEndpoint: 'https://meineba-postfach.invalid/recipients',
  sendEndpoint: 'https://meineba-postfach.invalid/messages/send',
};

export const mockPostfachMessage: PostfachMessage = {
  id: 'msg-1',
  folder: 'erhalten',
  subject: 'Ihr Bescheid ist verfügbar',
  sender: 'Agentur für Arbeit Musterstadt',
  sentAt: '2026-04-01T09:00:00.000Z',
  read: false,
  hasAttachments: true,
};

export const mockPostfachMessageDetail: PostfachMessageDetail = {
  ...mockPostfachMessage,
  text: 'Sehr geehrter Herr Mustermann, ...',
  history: [{ id: 'hist-1', author: 'Agentur für Arbeit', text: 'Nachricht gesendet.' }],
  attachments: [{ id: 'att-1', fileName: 'bescheid.pdf', sizeBytes: 12345 }],
};

export const mockPostfachRecipient: PostfachRecipient = {
  id: 'recipient-1',
  name: 'Agentur für Arbeit Musterstadt',
  topics: ['Allgemein', 'Leistungsantrag'],
};
