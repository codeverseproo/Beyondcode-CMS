import type { GlobalConfig } from 'payload'

export const FeatureFlags: GlobalConfig = {
  slug: 'feature-flags',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  admin: {
    description: 'Enable or disable features without code changes',
  },
  fields: [
    {
      name: 'comments',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Enable comments system (default: OFF for single author blog)',
          },
        },
        {
          name: 'moderation',
          type: 'select',
          options: [
            { label: 'Pre-moderation', value: 'pre' },
            { label: 'Post-moderation', value: 'post' },
            { label: 'No moderation', value: 'none' },
          ],
          defaultValue: 'pre',
          admin: {
            condition: (data) => data?.comments?.enabled,
          },
        },
        {
          name: 'allowAnonymous',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            condition: (data) => data?.comments?.enabled,
          },
        },
      ],
    },
    {
      name: 'newsletter',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Enable newsletter subscriptions',
          },
        },
        {
          name: 'doubleOptIn',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Require email verification before subscription',
          },
        },
        {
          name: 'autoWelcome',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Send welcome email after verification',
          },
        },
        {
          name: 'rssToEmail',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Automatically send new posts to subscribers',
          },
        },
      ],
    },
    {
      name: 'search',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Enable site search',
          },
        },
        {
          name: 'provider',
          type: 'select',
          options: [
            { label: 'PostgreSQL Full-Text', value: 'postgres' },
            { label: 'Meilisearch', value: 'meilisearch' },
          ],
          defaultValue: 'postgres',
          admin: {
            condition: (data) => data?.search?.enabled,
          },
        },
      ],
    },
    {
      name: 'analytics',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'respectDnt',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Respect Do Not Track browser setting',
          },
        },
        {
          name: 'anonymizeIp',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Anonymize IP addresses (GDPR compliance)',
          },
        },
      ],
    },
    {
      name: 'socialSharing',
      type: 'group',
      fields: [
        {
          name: 'showButtons',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'platforms',
          type: 'array',
          fields: [
            {
              name: 'platform',
              type: 'select',
              options: [
                { label: 'Twitter/X', value: 'twitter' },
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'Facebook', value: 'facebook' },
                { label: 'WhatsApp', value: 'whatsapp' },
                { label: 'Telegram', value: 'telegram' },
                { label: 'Reddit', value: 'reddit' },
                { label: 'Copy Link', value: 'copy' },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'readingTime',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Show estimated reading time on posts',
      },
    },
    {
      name: 'tableOfContents',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Auto-generate table of contents for long posts',
      },
    },
    {
      name: 'relatedPosts',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Show related posts at the end of articles',
      },
    },
    {
      name: 'codeCopy',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Show copy button on code blocks',
      },
    },
    {
      name: 'darkMode',
      type: 'select',
      options: [
        { label: 'System preference', value: 'system' },
        { label: 'Always dark', value: 'dark' },
        { label: 'Always light', value: 'light' },
        { label: 'User toggle', value: 'toggle' },
      ],
      defaultValue: 'system',
    },
    {
      name: 'betaFeatures',
      type: 'group',
      fields: [
        {
          name: 'aiAssistance',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Enable AI content assistance (experimental)',
          },
        },
        {
          name: 'realtimeCollaboration',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Enable real-time collaboration (requires WebSocket)',
          },
        },
      ],
    },
  ],
}
