import type { GlobalConfig } from 'payload'

export const Footer: GlobalConfig = {
  slug: 'footer',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'columns',
      type: 'array',
      fields: [
        {
          name: 'title',
          type: 'text',
          required: true,
        },
        {
          name: 'links',
          type: 'array',
          fields: [
            {
              name: 'label',
              type: 'text',
              required: true,
            },
            {
              name: 'link',
              type: 'text',
              required: true,
            },
            {
              name: 'external',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Open in new tab',
              },
            },
          ],
        },
      ],
      defaultValue: [
        {
          title: 'Content',
          links: [
            { label: 'Blog', link: '/blog' },
            { label: 'Categories', link: '/categories' },
            { label: 'Tags', link: '/tags' },
          ],
        },
        {
          title: 'Company',
          links: [
            { label: 'About', link: '/about' },
            { label: 'Contact', link: '/contact' },
          ],
        },
        {
          title: 'Legal',
          links: [
            { label: 'Privacy', link: '/privacy' },
            { label: 'Terms', link: '/terms' },
          ],
        },
      ],
    },
    {
      name: 'social',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'links',
          type: 'array',
          admin: {
            condition: (data) => data?.social?.enabled,
          },
          fields: [
            {
              name: 'platform',
              type: 'select',
              options: [
                { label: 'Twitter/X', value: 'twitter' },
                { label: 'GitHub', value: 'github' },
                { label: 'LinkedIn', value: 'linkedin' },
                { label: 'YouTube', value: 'youtube' },
                { label: 'RSS', value: 'rss' },
              ],
            },
            {
              name: 'url',
              type: 'text',
              required: true,
            },
            {
              name: 'icon',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Custom icon (optional)',
              },
            },
          ],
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
        },
        {
          name: 'title',
          type: 'text',
          defaultValue: 'Subscribe to our newsletter',
          admin: {
            condition: (data) => data?.newsletter?.enabled,
          },
        },
        {
          name: 'description',
          type: 'textarea',
          defaultValue: 'Get the latest articles delivered to your inbox.',
          admin: {
            condition: (data) => data?.newsletter?.enabled,
          },
        },
        {
          name: 'buttonText',
          type: 'text',
          defaultValue: 'Subscribe',
          admin: {
            condition: (data) => data?.newsletter?.enabled,
          },
        },
        {
          name: 'placeholder',
          type: 'text',
          defaultValue: 'Enter your email',
          admin: {
            condition: (data) => data?.newsletter?.enabled,
          },
        },
      ],
    },
    {
      name: 'copyright',
      type: 'group',
      fields: [
        {
          name: 'text',
          type: 'text',
          defaultValue: '© {year} Beyond IT. All rights reserved.',
          admin: {
            description: 'Use {year} for current year',
          },
        },
        {
          name: 'showCredits',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Show "Powered by Payload CMS" credit',
          },
        },
      ],
    },
    {
      name: 'backToTop',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Show back to top button',
      },
    },
  ],
}
