import FormData from 'form-data'
import type { EmailConfig, EmailMessage, EmailProvider } from './types'

export class MailgunProvider implements EmailProvider {
  private apiKey: string
  private domain: string
  private region: 'us' | 'eu'
  private from: string

  constructor(config: EmailConfig) {
    if (!config.mailgun?.apiKey || !config.mailgun?.domain) {
      throw new Error('Mailgun API key and domain are required')
    }
    this.apiKey = config.mailgun.apiKey
    this.domain = config.mailgun.domain
    this.region = config.mailgun.region || 'us'
    this.from = config.from
  }

  private get baseUrl(): string {
    return this.region === 'eu'
      ? `https://api.eu.mailgun.net/v3/${this.domain}`
      : `https://api.mailgun.net/v3/${this.domain}`
  }

  async send(message: EmailMessage): Promise<{ id: string; success: boolean }> {
    const from = message.from || this.from
    const to = Array.isArray(message.to) ? message.to.join(',') : message.to

    const formData = new FormData()
    formData.append('from', from)
    formData.append('to', to)
    formData.append('subject', message.subject)

    if (message.text) {
      formData.append('text', message.text)
    }

    if (message.html) {
      formData.append('html', message.html)
    }

    if (message.replyTo) {
      formData.append('h:Reply-To', message.replyTo)
    }

    const response = await fetch(`${this.baseUrl}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`api:${this.apiKey}`).toString('base64')}`,
        ...formData.getHeaders(),
      },
      body: formData.getBuffer(),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`Mailgun error: ${error}`)
    }

    const data = await response.json()

    return {
      id: data.id,
      success: true,
    }
  }

  async verify(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/events`, {
        headers: {
          Authorization: `Basic ${Buffer.from(`api:${this.apiKey}`).toString('base64')}`,
        },
      })
      return response.ok
    } catch {
      return false
    }
  }
}
