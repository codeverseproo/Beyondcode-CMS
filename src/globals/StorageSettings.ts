import type { GlobalConfig } from 'payload'

export const StorageSettings: GlobalConfig = {
  slug: 'storage-settings',
  access: {
    read: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
  },
  admin: {
    description: 'Configure media storage provider',
  },
  fields: [
    {
      name: 'provider',
      type: 'select',
      required: true,
      options: [
        { label: 'Local (Development)', value: 'local' },
        { label: 'Cloudflare R2', value: 'r2' },
        { label: 'AWS S3', value: 's3' },
      ],
      defaultValue: 'local',
      admin: {
        description: 'Storage provider for uploaded media',
      },
    },
    {
      name: 'publicUrl',
      type: 'text',
      required: true,
      defaultValue: '/media',
      admin: {
        description: 'Public URL prefix for media files',
      },
    },
    // Local configuration
    {
      name: 'local',
      type: 'group',
      label: 'Local Configuration',
      admin: {
        description: 'Configure local storage (shown when Local provider is selected)',
      },
      fields: [
        {
          name: 'basePath',
          type: 'text',
          defaultValue: './media',
          admin: {
            description: 'Local directory path (relative to project root)',
          },
        },
      ],
    },
    // R2 configuration
    {
      name: 'r2',
      type: 'group',
      label: 'R2 Configuration',
      admin: {
        description: 'Configure Cloudflare R2 storage (shown when R2 provider is selected)',
      },
      fields: [
        {
          name: 'accountId',
          type: 'text',
          required: true,
          admin: {
            description: 'Cloudflare Account ID',
          },
        },
        {
          name: 'accessKeyId',
          type: 'text',
          required: true,
          admin: {
            description: 'R2 Access Key ID (from Cloudflare R2 API Tokens)',
          },
        },
        {
          name: 'secretAccessKey',
          type: 'text',
          required: true,
          admin: {
            description: 'R2 Secret Access Key',
          },
        },
        {
          name: 'bucket',
          type: 'text',
          required: true,
          defaultValue: 'beyondit-blog',
        },
        {
          name: 'customDomain',
          type: 'text',
          admin: {
            description: 'Custom domain for R2 (e.g., media.beyondit.blog)',
          },
        },
      ],
    },
    // S3 configuration
    {
      name: 's3',
      type: 'group',
      label: 'S3 Configuration',
      admin: {
        description: 'Configure S3 storage (shown when S3 provider is selected)',
      },
      fields: [
        {
          name: 'endpoint',
          type: 'text',
          admin: {
            description: 'S3-compatible endpoint (leave empty for AWS)',
          },
        },
        {
          name: 'region',
          type: 'text',
          required: true,
          defaultValue: 'us-east-1',
        },
        {
          name: 'bucket',
          type: 'text',
          required: true,
          defaultValue: 'beyondit-blog',
        },
        {
          name: 'accessKeyId',
          type: 'text',
          required: true,
          admin: {
            description: 'S3 Access Key ID',
          },
        },
        {
          name: 'secretAccessKey',
          type: 'text',
          required: true,
          admin: {
            description: 'S3 Secret Access Key',
          },
        },
      ],
    },
    {
      name: 'imageProcessing',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Enable automatic image optimization',
          },
        },
        {
          name: 'format',
          type: 'select',
          options: [
            { label: 'WebP', value: 'webp' },
            { label: 'AVIF', value: 'avif' },
            { label: 'JPEG', value: 'jpeg' },
            { label: 'PNG', value: 'png' },
          ],
          defaultValue: 'webp',
          admin: {
            description: 'Output format for optimized images',
          },
        },
        {
          name: 'quality',
          type: 'number',
          min: 1,
          max: 100,
          defaultValue: 85,
          admin: {
            description: 'Compression quality (1-100)',
          },
        },
        {
          name: 'keepOriginal',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Keep original image alongside optimized version',
          },
        },
      ],
    },
    {
      name: 'sizes',
      type: 'array',
      admin: {
        description: 'Define image sizes for responsive images',
      },
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
        },
        {
          name: 'width',
          type: 'number',
          required: true,
        },
        {
          name: 'height',
          type: 'number',
          admin: {
            description: 'Leave empty to maintain aspect ratio',
          },
        },
      ],
      defaultValue: [
        { name: 'thumbnail', width: 400, height: 300 },
        { name: 'card', width: 768, height: 1024 },
        { name: 'feature', width: 1920 },
      ],
    },
    {
      name: 'limits',
      type: 'group',
      fields: [
        {
          name: 'maxFileSize',
          type: 'number',
          required: true,
          defaultValue: 5,
          min: 1,
          max: 100,
          admin: {
            description: 'Maximum file size in MB',
          },
        },
        {
          name: 'maxWidth',
          type: 'number',
          defaultValue: 4000,
          admin: {
            description: 'Maximum image width (larger images will be resized)',
          },
        },
        {
          name: 'maxHeight',
          type: 'number',
          defaultValue: 4000,
          admin: {
            description: 'Maximum image height',
          },
        },
      ],
    },
    {
      name: 'cdn',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'url',
          type: 'text',
          admin: {
            description: 'CDN base URL (e.g., https://cdn.beyondit.blog)',
          },
        },
        {
          name: 'cacheDuration',
          type: 'number',
          defaultValue: 31536000, // 1 year
          admin: {
            description: 'Cache duration in seconds',
          },
        },
      ],
    },
  ],
}
