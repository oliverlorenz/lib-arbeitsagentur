import { beforeEach, describe, expect, test, vi } from 'vitest';
import { writeFile } from 'node:fs/promises';
import { MeineBaPostfachService } from './meineba-postfach.service.js';
import {
  mockAxios,
  mockPostfachConfig,
  mockPostfachMessage,
  mockPostfachMessageDetail,
  mockPostfachRecipient,
} from './meineba-postfach.mocks.js';

vi.mock('node:fs/promises', () => ({ writeFile: vi.fn() }));

describe('MeineBaPostfachService', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('listMessages', () => {
    test('lists messages without a folder filter', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [mockPostfachMessage] });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      const result = await service.listMessages();

      expect(mockAxios.get).toHaveBeenCalledWith(mockPostfachConfig.listEndpoint, {
        params: undefined,
      });
      expect(result).toEqual([mockPostfachMessage]);
    });

    test('lists messages filtered by folder', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [] });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      await service.listMessages('gesendet');

      expect(mockAxios.get).toHaveBeenCalledWith(mockPostfachConfig.listEndpoint, {
        params: { folder: 'gesendet' },
      });
    });
  });

  describe('readMessage', () => {
    test('returns the message detail', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockPostfachMessageDetail });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      const result = await service.readMessage('msg-1');

      expect(mockAxios.get).toHaveBeenCalledWith(`${mockPostfachConfig.messageEndpoint}/msg-1`, {
        params: undefined,
      });
      expect(result).toEqual(mockPostfachMessageDetail);
    });

    test('returns undefined when the message does not exist', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: null });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      await expect(service.readMessage('missing')).resolves.toBeUndefined();
    });

    test('passes the folder filter through when given', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockPostfachMessageDetail });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      await service.readMessage('msg-1', 'gesendet');

      expect(mockAxios.get).toHaveBeenCalledWith(`${mockPostfachConfig.messageEndpoint}/msg-1`, {
        params: { folder: 'gesendet' },
      });
    });
  });

  describe('readMessageOrFail', () => {
    test('returns the result when readMessage succeeds', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: mockPostfachMessageDetail });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      await expect(service.readMessageOrFail('msg-1')).resolves.toEqual(mockPostfachMessageDetail);
    });

    test('throws when readMessage resolves to undefined', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: null });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      await expect(service.readMessageOrFail('missing')).rejects.toThrow(
        'Failed to read message missing: No response',
      );
    });
  });

  describe('downloadAttachment', () => {
    test('writes the attachment to disk with mode 0600', async () => {
      const buffer = new TextEncoder().encode('%PDF-1.4 ...').buffer;
      mockAxios.get.mockResolvedValueOnce({ data: buffer });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      await service.downloadAttachment('msg-1', 'att-1', '/tmp/bescheid.pdf', 'erhalten');

      expect(mockAxios.get).toHaveBeenCalledWith(
        `${mockPostfachConfig.attachmentEndpoint}/msg-1/att-1`,
        { params: { folder: 'erhalten' }, responseType: 'arraybuffer' },
      );
      expect(writeFile).toHaveBeenCalledWith('/tmp/bescheid.pdf', Buffer.from(buffer), {
        mode: 0o600,
      });
    });

    test('omits the folder filter when not given', async () => {
      const buffer = new TextEncoder().encode('%PDF-1.4 ...').buffer;
      mockAxios.get.mockResolvedValueOnce({ data: buffer });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      await service.downloadAttachment('msg-1', 'att-1', '/tmp/bescheid.pdf');

      expect(mockAxios.get).toHaveBeenCalledWith(
        `${mockPostfachConfig.attachmentEndpoint}/msg-1/att-1`,
        { params: undefined, responseType: 'arraybuffer' },
      );
    });
  });

  describe('getRecipients', () => {
    test('returns the recipient list', async () => {
      mockAxios.get.mockResolvedValueOnce({ data: [mockPostfachRecipient] });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      const result = await service.getRecipients();

      expect(mockAxios.get).toHaveBeenCalledWith(mockPostfachConfig.recipientsEndpoint);
      expect(result).toEqual([mockPostfachRecipient]);
    });
  });

  describe('sendMessage', () => {
    test('only previews without confirm', async () => {
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      const result = await service.sendMessage({
        recipientId: 'recipient-1',
        topic: 'Allgemein',
        subject: 'Rückfrage',
        text: 'Ich habe eine Rückfrage.',
        confirm: false,
      });

      expect(result).toEqual({
        sent: false,
        preview: {
          recipientId: 'recipient-1',
          topic: 'Allgemein',
          subject: 'Rückfrage',
          text: 'Ich habe eine Rückfrage.',
        },
      });
      expect(mockAxios.post).not.toHaveBeenCalled();
    });

    test('sends the message when confirm is true', async () => {
      mockAxios.post.mockResolvedValueOnce({ data: { id: 'sent-1' } });
      const service = MeineBaPostfachService.createInstance(mockAxios, mockPostfachConfig);

      const result = await service.sendMessage({
        recipientId: 'recipient-1',
        topic: 'Allgemein',
        subject: 'Rückfrage',
        text: 'Ich habe eine Rückfrage.',
        confirm: true,
      });

      expect(mockAxios.post).toHaveBeenCalledWith(mockPostfachConfig.sendEndpoint, {
        recipientId: 'recipient-1',
        topic: 'Allgemein',
        subject: 'Rückfrage',
        text: 'Ich habe eine Rückfrage.',
      });
      expect(result).toEqual({ sent: true, messageId: 'sent-1' });
    });
  });
});
