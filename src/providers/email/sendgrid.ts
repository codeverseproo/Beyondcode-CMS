import type { EmailConfig, EmailMessage, EmailProvider } from './types'

// SendGrid implementation using native fetch
export class SendGridProvider implements EmailProvider {
  private apiKey: string
  private from: string

  constructor(config: EmailConfig) {
    if (!config.sendgrid?.apiKey) {
      throw new Error('SendGrid API key is required')
    }
    this.apiKey = config.sendgrid.apiKey
    this.from = config.from
  }

  async send(message: EmailMessage): Promise<{ id: string; success: boolean }> {
    const from = message.from || this.from
    const to = Array.isArray(message.to) ? message.to : [message.to]

    const payload = {
      personalizations: to.map(email => ({
        to: [{ email }],
      })),
      from: { email: from },
      subject: message.subject,
      content: [
        ...(message.text ? [{ type: 'text/plain', value: message.text }] : []),
        ...(message.html ? [{ type: 'text/html', value: message.html }] : []),
      ],
      reply_to: message.replyTo ? { email: message.replyTo } : undefined,
    }

    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`SendGrid error: ${error}`)
    }

    // SendGrid returns message ID in headers
    const messageId = response.headers.get('X-Message-Id') || ''

    return {
      id: messageId,
      success: true,
    }
  }

  async verify(): Promise<boolean> {
    try {
      const response = await fetch('https://api.sendgrid.com/v3/user/profile', {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
        },
      })
      return response.ok
    } catch {
      return false
    }
  }
}
