import { writeFile } from 'node:fs/promises';
import type { AxiosInstance } from 'axios';
import type {
  MeineBaPostfachConfig,
  NewPostfachMessage,
  PostfachFolder,
  PostfachMessage,
  PostfachMessageDetail,
  PostfachRecipient,
  PostfachSendResult,
} from './meineba-postfach.types.js';

export class MeineBaPostfachService {
  public static createInstance(
    axios: AxiosInstance,
    config: MeineBaPostfachConfig,
  ): MeineBaPostfachService {
    return new MeineBaPostfachService(axios, config);
  }

  constructor(
    private readonly axios: AxiosInstance,
    private readonly config: MeineBaPostfachConfig,
  ) {}

  public async listMessages(folder?: PostfachFolder): Promise<PostfachMessage[]> {
    const response = await this.axios.get<PostfachMessage[]>(this.config.listEndpoint, {
      params: folder === undefined ? undefined : { folder },
    });
    return response.data;
  }

  public async readMessage(
    messageId: string,
    folder?: PostfachFolder,
  ): Promise<PostfachMessageDetail | undefined> {
    const response = await this.axios.get<PostfachMessageDetail | null>(
      `${this.config.messageEndpoint}/${messageId}`,
      { params: folder === undefined ? undefined : { folder } },
    );
    return response.data ?? undefined;
  }

  public async readMessageOrFail(
    messageId: string,
    folder?: PostfachFolder,
  ): Promise<PostfachMessageDetail> {
    const result = await this.readMessage(messageId, folder);
    if (!result) throw new Error(`Failed to read message ${messageId}: No response`);
    return result;
  }

  public async downloadAttachment(
    messageId: string,
    attachmentId: string,
    saveTo: string,
    folder?: PostfachFolder,
  ): Promise<void> {
    const response = await this.axios.get<ArrayBuffer>(
      `${this.config.attachmentEndpoint}/${messageId}/${attachmentId}`,
      { params: folder === undefined ? undefined : { folder }, responseType: 'arraybuffer' },
    );
    await writeFile(saveTo, Buffer.from(response.data), { mode: 0o600 });
  }

  public async getRecipients(): Promise<PostfachRecipient[]> {
    const response = await this.axios.get<PostfachRecipient[]>(this.config.recipientsEndpoint);
    return response.data;
  }

  public async sendMessage(input: NewPostfachMessage): Promise<PostfachSendResult> {
    if (!input.confirm) {
      return {
        sent: false,
        preview: {
          recipientId: input.recipientId,
          topic: input.topic,
          subject: input.subject,
          text: input.text,
        },
      };
    }

    const response = await this.axios.post<{ id: string }>(this.config.sendEndpoint, {
      recipientId: input.recipientId,
      topic: input.topic,
      subject: input.subject,
      text: input.text,
    });

    return { sent: true, messageId: response.data.id };
  }
}
