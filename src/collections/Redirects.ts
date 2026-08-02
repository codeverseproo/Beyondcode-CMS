import type { CollectionConfig } from 'payload'

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: {
    singular: 'Redirect',
    plural: 'Redirects',
  },
  admin: {
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'type', 'status'],
    description: 'Manage URL redirects. Use * for wildcards (e.g., /articles/* → /blogs/*)',
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'from',
      type: 'text',
      required: true,
      label: 'From URL',
      admin: {
        description: 'The URL pattern to match (e.g., /articles/* or /old-page)',
      },
    },
    {
      name: 'to',
      type: 'text',
      required: true,
      label: 'To URL',
      admin: {
        description: 'The destination URL. Use $1, $2, etc. to capture wildcard groups',
      },
    },
    {
      name: 'type',
      type: 'select',
      required: true,
      defaultValue: '301',
      options: [
        { label: '301 - Permanent Redirect', value: '301' },
        { label: '302 - Temporary Redirect', value: '302' },
        { label: '307 - Temporary Redirect (Preserve Method)', value: '307' },
        { label: '308 - Permanent Redirect (Preserve Method)', value: '308' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      required: true,
      defaultValue: 'active',
      options: [
        { label: 'Active', value: 'active' },
        { label: 'Inactive', value: 'inactive' },
      ],
    },
    {
      name: 'priority',
      type: 'number',
      defaultValue: 100,
      min: 1,
      max: 1000,
      admin: {
        description: 'Higher priority redirects are checked first',
      },
    },
    {
      name: 'isPattern',
      type: 'checkbox',
      defaultValue: false,
      label: 'Is Pattern Match',
      admin: {
        description: 'Enable if using wildcards (*) in the From URL',
      },
    },
    {
      name: 'description',
      type: 'text',
      label: 'Description',
      admin: {
        description: 'Optional note about this redirect',
      },
    },
  ],
  hooks: {
    beforeChange: [
      async ({ data, operation }) => {
        // Auto-enable pattern matching if wildcard is detected
        if (data.from && data.from.includes('*')) {
          data.isPattern = true
        }
        return data
      },
    ],
  },
}