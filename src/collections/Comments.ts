import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access/roles'

export const Comments: CollectionConfig = {
  slug: 'comments',
  admin: {
    useAsTitle: 'content',
    defaultColumns: ['author', 'post', 'status', 'createdAt'],
    description: 'Comments require approval before appearing on the site',
  },
  access: {
    create: () => true, // Anyone can submit a comment
    read: isAdmin, // Only admins can read in dashboard
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'post',
      type: 'relationship',
      relationTo: 'posts',
      required: true,
      hasMany: false,
      index: true,
    },
    {
      name: 'author',
      type: 'text',
      required: true,
      label: 'Author Name',
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      label: 'Email Address',
    },
    {
      name: 'website',
      type: 'text',
      label: 'Website (optional)',
      validate: (value: unknown) => {
        if (!value) return true
        if (typeof value !== 'string') return 'Please enter a valid URL'
        try {
          new URL(value)
          return true
        } catch {
          return 'Please enter a valid URL'
        }
      },
    },
    {
      name: 'content',
      type: 'textarea',
      required: true,
      label: 'Comment',
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending', value: 'pending' },
        { label: 'Approved', value: 'approved' },
        { label: 'Rejected', value: 'rejected' },
        { label: 'Spam', value: 'spam' },
      ],
      defaultValue: 'pending',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'parent',
      type: 'relationship',
      relationTo: 'comments',
      hasMany: false,
      admin: {
        description: 'Reply to another comment (for threading)',
      },
    },
    {
      name: 'ipAddress',
      type: 'text',
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'userAgent',
      type: 'text',
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
  ],
  hooks: {
    beforeValidate: [
      async ({ data, req }) => {
        if (!data) return data
        // Capture IP and user agent for spam detection
        const headers = (req as any)?.headers
        if (req && !data.ipAddress) {
          data.ipAddress = headers?.['x-forwarded-for'] || (req as any).socket?.remoteAddress
        }
        if (req && !data.userAgent) {
          data.userAgent = headers?.['user-agent']
        }
        return data
      },
    ],
  },
}
