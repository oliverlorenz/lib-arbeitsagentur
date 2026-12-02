export type PostfachFolder = 'erhalten' | 'gesendet' | 'entwurf' | 'geloescht';

export type PostfachMessage = {
  id: string;
  folder: PostfachFolder;
  subject: string;
  sender?: string;
  recipient?: string;
  sentAt?: string;
  read?: boolean;
  hasAttachments?: boolean;
};

export type PostfachAttachment = {
  id: string;
  fileName: string;
  sizeBytes?: number;
};

export type PostfachHistoryEntry = {
  id: string;
  author?: string;
  text: string;
  sentAt?: string;
};

export type PostfachMessageDetail = PostfachMessage & {
  text: string;
  history: PostfachHistoryEntry[];
  attachments: PostfachAttachment[];
};

export type PostfachRecipient = {
  id: string;
  name: string;
  topics: string[];
};

export type NewPostfachMessage = {
  recipientId: string;
  topic: string;
  subject: string;
  text: string;
  confirm: boolean;
};

export type PostfachSendPreview = {
  sent: false;
  preview: {
    recipientId: string;
    topic: string;
    subject: string;
    text: string;
  };
};

export type PostfachSendConfirmation = {
  sent: true;
  messageId: string;
};

export type PostfachSendResult = PostfachSendPreview | PostfachSendConfirmation;

/**
 * Endpoint paths for one "Meine BA" Postfach backend. Undocumented API per
 * #21 — this library does not hardcode or guess them; the caller supplies
 * verified values, the same way #20 does for the OIDC endpoints.
 */
export type MeineBaPostfachConfig = {
  listEndpoint: string;
  messageEndpoint: string;
  attachmentEndpoint: string;
  recipientsEndpoint: string;
  sendEndpoint: string;
};
