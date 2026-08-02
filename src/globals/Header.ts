import type { GlobalConfig } from 'payload'

export const Header: GlobalConfig = {
  slug: 'header',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'logo',
      type: 'group',
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Text', value: 'text' },
            { label: 'Image', value: 'image' },
          ],
          defaultValue: 'text',
        },
        {
          name: 'text',
          type: 'text',
          defaultValue: 'Beyond IT',
          admin: {
            condition: (data) => data?.logo?.type === 'text',
          },
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          admin: {
            condition: (data) => data?.logo?.type === 'image',
          },
        },
        {
          name: 'link',
          type: 'text',
          defaultValue: '/',
        },
      ],
    },
    {
      name: 'navigation',
      type: 'array',
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Link', value: 'link' },
            { label: 'Dropdown', value: 'dropdown' },
          ],
          defaultValue: 'link',
        },
        {
          name: 'label',
          type: 'text',
          required: true,
        },
        {
          name: 'link',
          type: 'text',
          required: true,
          admin: {
            description: 'URL or path (e.g., /blog, /about, https://example.com)',
          },
        },
        {
          name: 'external',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Open in new tab',
          },
        },
        {
          name: 'highlight',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Style as primary button',
          },
        },
        {
          name: 'items',
          type: 'array',
          admin: {
            condition: (data) => data?.type === 'dropdown',
          },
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
            },
            {
              name: 'description',
              type: 'textarea',
              admin: {
                description: 'Optional description for mega menu style',
              },
            },
          ],
        },
      ],
      defaultValue: [
        { label: 'Home', link: '/' },
        { label: 'Blog', link: '/blog' },
        { label: 'About', link: '/about' },
        { label: 'Contact', link: '/contact' },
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
        },
        {
          name: 'placeholder',
          type: 'text',
          defaultValue: 'Search articles...',
        },
      ],
    },
    {
      name: 'cta',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'label',
          type: 'text',
          defaultValue: 'Subscribe',
        },
        {
          name: 'link',
          type: 'text',
          defaultValue: '/newsletter',
        },
      ],
    },
    {
      name: 'sticky',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        description: 'Keep header fixed when scrolling',
      },
    },
  ],
}
