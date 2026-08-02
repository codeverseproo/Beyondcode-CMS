// @ts-ignore - nodemailer types not installed
import nodemailer from 'nodemailer'
import type { EmailConfig, EmailMessage, EmailProvider } from './types'

export class SMTPProvider implements EmailProvider {
  private transporter: any
  private from: string

  constructor(config: EmailConfig) {
    if (!config.smtp) {
      throw new Error('SMTP configuration is required')
    }

    this.transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
      pool: true,
      maxConnections: 5,
    })

    this.from = config.from
  }

  async send(message: EmailMessage): Promise<{ id: string; success: boolean }> {
    const from = message.from || this.from
    const to = Array.isArray(message.to) ? message.to.join(', ') : message.to

    const result = await this.transporter.sendMail({
      from,
      to,
      subject: message.subject,
      text: message.text,
      html: message.html,
      replyTo: message.replyTo,
      attachments: message.attachments?.map(att => ({
        filename: att.filename,
        content: att.content,
        contentType: att.contentType,
      })),
    })

    return {
      id: result.messageId || '',
      success: true,
    }
  }

  async verify(): Promise<boolean> {
    try {
      await this.transporter.verify()
      return true
    } catch {
      return false
    }
  }
}
