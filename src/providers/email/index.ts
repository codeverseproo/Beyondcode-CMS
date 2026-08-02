import { ResendProvider } from './resend'
import { SendGridProvider } from './sendgrid'
import { MailgunProvider } from './mailgun'
import { SMTPProvider } from './smtp'
import type { EmailConfig, EmailMessage, EmailProvider } from './types'

// Re-export types
export * from './types'

// Global provider instance
let emailProvider: EmailProvider | null = null

export function initializeEmailProvider(config: EmailConfig): EmailProvider {
  switch (config.provider) {
    case 'resend':
      emailProvider = new ResendProvider(config)
      break
    case 'sendgrid':
      emailProvider = new SendGridProvider(config)
      break
    case 'mailgun':
      emailProvider = new MailgunProvider(config)
      break
    case 'smtp':
      emailProvider = new SMTPProvider(config)
      break
    default:
      throw new Error(`Unknown email provider: ${config.provider}`)
  }

  return emailProvider
}

export function getEmailProvider(): EmailProvider {
  if (!emailProvider) {
    throw new Error('Email provider not initialized. Call initializeEmailProvider first.')
  }
  return emailProvider
}

export async function sendEmail(message: EmailMessage): Promise<{ id: string; success: boolean }> {
  const provider = getEmailProvider()
  return provider.send(message)
}

export async function verifyEmailProvider(): Promise<boolean> {
  try {
    const provider = getEmailProvider()
    return await provider.verify()
  } catch {
    return false
  }
}

// Helper to create email config from Payload global settings
export function createEmailConfig(settings: any): EmailConfig {
  const provider = settings.provider || 'resend'
  const from = settings.fromEmail || 'noreply@beyondit.blog'

  const config: EmailConfig = {
    provider,
    from,
    fromName: settings.fromName || 'Beyond IT Blog',
  }

  switch (provider) {
    case 'resend':
      config.resend = {
        apiKey: settings.resendApiKey || '',
      }
      break
    case 'sendgrid':
      config.sendgrid = {
        apiKey: settings.sendgridApiKey || '',
      }
      break
    case 'mailgun':
      config.mailgun = {
        apiKey: settings.mailgunApiKey || '',
        domain: settings.mailgunDomain || '',
        region: settings.mailgunRegion || 'us',
      }
      break
    case 'smtp':
      config.smtp = {
        host: settings.smtpHost || '',
        port: parseInt(settings.smtpPort) || 587,
        secure: settings.smtpSecure || false,
        user: settings.smtpUser || '',
        pass: settings.smtpPass || '',
      }
      break
  }

  return config
}
