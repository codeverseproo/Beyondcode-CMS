export interface EmailConfig {
  provider: 'resend' | 'sendgrid' | 'mailgun' | 'smtp'
  from: string
  fromName: string
  // Provider-specific configs
  resend?: {
    apiKey: string
  }
  sendgrid?: {
    apiKey: string
  }
  mailgun?: {
    apiKey: string
    domain: string
    region?: 'us' | 'eu'
  }
  smtp?: {
    host: string
    port: number
    secure: boolean
    user: string
    pass: string
  }
}

export interface EmailMessage {
  to: string | string[]
  subject: string
  html?: string
  text?: string
  from?: string
  replyTo?: string
  attachments?: Array<{
    filename: string
    content: Buffer | string
    contentType?: string
  }>
}

export interface EmailProvider {
  send(message: EmailMessage): Promise<{ id: string; success: boolean }>
  verify(): Promise<boolean>
}

export interface BulkEmailResult {
  successful: number
  failed: number
  errors: Array<{ email: string; error: string }>
}
