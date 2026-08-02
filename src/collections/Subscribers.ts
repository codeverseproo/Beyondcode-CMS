import type { CollectionConfig } from 'payload'
import { isAdmin } from '../access/roles'

export const Subscribers: CollectionConfig = {
  slug: 'subscribers',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'status', 'subscribedAt', 'verifiedAt'],
    description: 'Newsletter subscribers with email verification',
  },
  access: {
    create: () => true, // Anyone can subscribe
    read: isAdmin,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'email',
      type: 'email',
      required: true,
      unique: true,
      index: true,
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Pending Verification', value: 'pending' },
        { label: 'Active', value: 'active' },
        { label: 'Unsubscribed', value: 'unsubscribed' },
        { label: 'Bounced', value: 'bounced' },
      ],
      defaultValue: 'pending',
      required: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'verificationToken',
      type: 'text',
      index: true,
      admin: {
        readOnly: true,
        description: 'Token sent for email verification',
      },
    },
    {
      name: 'verificationTokenExpiry',
      type: 'date',
      admin: {
        readOnly: true,
        description: 'When the verification token expires',
      },
    },
    {
      name: 'verifiedAt',
      type: 'date',
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'subscribedAt',
      type: 'date',
      index: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'unsubscribedAt',
      type: 'date',
      admin: {
        readOnly: true,
        position: 'sidebar',
      },
    },
    {
      name: 'source',
      type: 'select',
      options: [
        { label: 'Website', value: 'website' },
        { label: 'Footer Form', value: 'footer' },
        { label: 'Article CTA', value: 'article' },
        { label: 'Popup', value: 'popup' },
        { label: 'Manual Import', value: 'manual' },
      ],
      defaultValue: 'website',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'preferences',
      type: 'group',
      fields: [
        {
          name: 'frequency',
          type: 'select',
          options: [
            { label: 'Weekly', value: 'weekly' },
            { label: 'Monthly', value: 'monthly' },
            { label: 'All Updates', value: 'all' },
          ],
          defaultValue: 'weekly',
        },
        {
          name: 'categories',
          type: 'relationship',
          relationTo: 'categories',
          hasMany: true,
        },
      ],
    },
    {
      name: 'metadata',
      type: 'json',
      admin: {
        description: 'Additional metadata (IP, referrer, etc.)',
      },
    },
  ],
  hooks: {
    beforeValidate: [
      async ({ data, req, operation }) => {
        if (!data) return data
        const headers = (req as any)?.headers
        
        // Set subscription date on create
        if (operation === 'create' && !data.subscribedAt) {
          data.subscribedAt = new Date().toISOString()
        }
        
        // Capture metadata for analytics
        if (req && operation === 'create') {
          data.metadata = {
            ...data.metadata,
            ipAddress: headers?.['x-forwarded-for'] || (req as any).socket?.remoteAddress,
            userAgent: headers?.['user-agent'],
            referrer: headers?.['referer'],
          }
        }
        
        return data
      },
    ],
  },
}
