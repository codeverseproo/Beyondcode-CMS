import { Resend } from 'resend'
import type { EmailConfig, EmailMessage, EmailProvider } from './types'

export class ResendProvider implements EmailProvider {
  private client: Resend
  private from: string

  constructor(config: EmailConfig) {
    if (!config.resend?.apiKey) {
      throw new Error('Resend API key is required')
    }
    this.client = new Resend(config.resend.apiKey)
    this.from = config.from
  }

  async send(message: EmailMessage): Promise<{ id: string; success: boolean }> {
    const from = message.from || this.from
    const to = Array.isArray(message.to) ? message.to : [message.to]

    const response = await this.client.emails.send({
      from,
      to,
      subject: message.subject,
      html: message.html,
      text: message.text,
    } as any)

    if (response.error) {
      throw new Error(`Resend error: ${response.error.message}`)
    }

    return {
      id: response.data?.id || '',
      success: true,
    }
  }

  async verify(): Promise<boolean> {
    try {
      // Resend doesn't have a direct verify method, so we try to send a test
      // This will fail if the API key is invalid
      await this.client.emails.send({
        from: this.from,
        to: 'test@example.com',
        subject: 'Verification',
        text: 'Test',
      })
      return true
    } catch {
      return false
    }
  }
}
