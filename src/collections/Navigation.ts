import type { CollectionConfig } from 'payload'

export const Navigation: CollectionConfig = {
  slug: 'navigation',
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'location', 'isActive', 'updatedAt'],
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
      admin: {
        description: 'Navigation name (e.g., Main Menu, Footer, Sidebar)',
      },
    },
    {
      name: 'location',
      type: 'select',
      options: [
        { label: 'Header', value: 'header' },
        { label: 'Footer', value: 'footer' },
        { label: 'Sidebar', value: 'sidebar' },
        { label: 'Mobile Menu', value: 'mobile' },
        { label: 'Custom', value: 'custom' },
      ],
      required: true,
    },
    {
      name: 'isActive',
      type: 'checkbox',
      defaultValue: true,
    },
    {
      name: 'items',
      type: 'array',
      fields: [
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Link', value: 'link' },
            { label: 'Dropdown', value: 'dropdown' },
            { label: 'Separator', value: 'separator' },
          ],
          defaultValue: 'link',
        },
        {
          name: 'label',
          type: 'text',
          required: true,
          admin: {
            condition: (data) => data?.type !== 'separator',
          },
        },
        {
          name: 'link',
          type: 'text',
          required: true,
          admin: {
            condition: (data) => data?.type === 'link',
            description: 'URL or path (e.g., /about, https://example.com)',
          },
        },
        {
          name: 'page',
          type: 'relationship',
          relationTo: 'pages',
          admin: {
            condition: (data) => data?.type === 'link',
            description: 'Or link to a page',
          },
        },
        {
          name: 'external',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            condition: (data) => data?.type === 'link',
            description: 'Open in new tab',
          },
        },
        {
          name: 'icon',
          type: 'text',
          admin: {
            condition: (data) => data?.type !== 'separator',
            description: 'Lucide icon name (e.g., Home, FileText, Mail)',
          },
        },
        {
          name: 'highlight',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            condition: (data) => data?.type === 'link',
            description: 'Style as primary button',
          },
        },
        {
          name: 'order',
          type: 'number',
          defaultValue: 0,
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
              name: 'page',
              type: 'relationship',
              relationTo: 'pages',
            },
            {
              name: 'external',
              type: 'checkbox',
              defaultValue: false,
            },
            {
              name: 'icon',
              type: 'text',
              admin: {
                description: 'Lucide icon name',
              },
            },
            {
              name: 'description',
              type: 'textarea',
            },
            {
              name: 'order',
              type: 'number',
              defaultValue: 0,
            },
          ],
        },
      ],
    },
  ],
}
