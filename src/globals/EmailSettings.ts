import type { GlobalConfig } from 'payload'

export const EmailSettings: GlobalConfig = {
  slug: 'email-settings',
  access: {
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
  },
  admin: {
    description: 'Configure email provider and sending settings',
  },
  fields: [
    {
      name: 'provider',
      type: 'select',
      required: true,
      options: [
        { label: 'Resend', value: 'resend' },
        { label: 'SendGrid', value: 'sendgrid' },
        { label: 'Mailgun', value: 'mailgun' },
        { label: 'SMTP', value: 'smtp' },
      ],
      defaultValue: 'resend',
      admin: {
        description: 'Choose your email service provider',
      },
    },
    {
      name: 'from',
      type: 'group',
      fields: [
        {
          name: 'email',
          type: 'email',
          required: true,
          defaultValue: 'hello@beyondit.blog',
          admin: {
            description: 'Sender email address',
          },
        },
        {
          name: 'name',
          type: 'text',
          required: true,
          defaultValue: 'Beyond IT',
          admin: {
            description: 'Sender name',
          },
        },
      ],
    },
    {
      name: 'replyTo',
      type: 'email',
      admin: {
        description: 'Reply-to address (optional)',
      },
    },
    // Resend configuration
    {
      name: 'resend',
      type: 'group',
      admin: {
        condition: (data) => data?.provider === 'resend',
      },
      fields: [
        {
          name: 'apiKey',
          type: 'text',
          required: true,
          admin: {
            description: 'Resend API key (starts with re_)',
            readOnly: true, // Only show last 4 chars in UI
          },
        },
      ],
    },
    // SendGrid configuration
    {
      name: 'sendgrid',
      type: 'group',
      admin: {
        condition: (data) => data?.provider === 'sendgrid',
      },
      fields: [
        {
          name: 'apiKey',
          type: 'text',
          required: true,
          admin: {
            description: 'SendGrid API key',
            readOnly: true,
          },
        },
      ],
    },
    // Mailgun configuration
    {
      name: 'mailgun',
      type: 'group',
      admin: {
        condition: (data) => data?.provider === 'mailgun',
      },
      fields: [
        {
          name: 'apiKey',
          type: 'text',
          required: true,
          admin: {
            description: 'Mailgun API key',
            readOnly: true,
          },
        },
        {
          name: 'domain',
          type: 'text',
          required: true,
          admin: {
            description: 'Mailgun domain (e.g., mg.beyondit.blog)',
          },
        },
        {
          name: 'region',
          type: 'select',
          options: [
            { label: 'US', value: 'us' },
            { label: 'EU', value: 'eu' },
          ],
          defaultValue: 'us',
        },
      ],
    },
    // SMTP configuration
    {
      name: 'smtp',
      type: 'group',
      admin: {
        condition: (data) => data?.provider === 'smtp',
      },
      fields: [
        {
          name: 'host',
          type: 'text',
          required: true,
          defaultValue: 'smtp.gmail.com',
        },
        {
          name: 'port',
          type: 'number',
          required: true,
          defaultValue: 587,
        },
        {
          name: 'secure',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Use TLS (usually true for port 465, false for 587)',
          },
        },
        {
          name: 'user',
          type: 'text',
          required: true,
        },
        {
          name: 'pass',
          type: 'text',
          required: true,
          admin: {
            description: 'App password (not your regular password)',
            readOnly: true,
          },
        },
      ],
    },
    {
      name: 'templates',
      type: 'group',
      fields: [
        {
          name: 'welcomeSubject',
          type: 'text',
          defaultValue: 'Welcome to Beyond IT Newsletter!',
        },
        {
          name: 'welcomeTemplate',
          type: 'textarea',
          admin: {
            description: 'Welcome email HTML template. Use {{email}}, {{unsubscribeUrl}} placeholders.',
          },
        },
        {
          name: 'confirmationSubject',
          type: 'text',
          defaultValue: 'Please confirm your subscription',
        },
        {
          name: 'confirmationTemplate',
          type: 'textarea',
          admin: {
            description: 'Confirmation email template. Use {{verificationUrl}} placeholder.',
          },
        },
      ],
    },
    {
      name: 'limits',
      type: 'group',
      fields: [
        {
          name: 'dailyLimit',
          type: 'number',
          defaultValue: 100,
          min: 1,
          admin: {
            description: 'Maximum emails per day (for rate limiting)',
          },
        },
        {
          name: 'batchSize',
          type: 'number',
          defaultValue: 50,
          min: 1,
          max: 500,
          admin: {
            description: 'Emails per batch for bulk sends',
          },
        },
        {
          name: 'ratePerSecond',
          type: 'number',
          defaultValue: 10,
          min: 1,
          admin: {
            description: 'Emails per second rate limit',
          },
        },
      ],
    },
    {
      name: 'testEmail',
      type: 'email',
      admin: {
        description: 'Send test email to this address to verify configuration',
      },
    },
  ],
}
