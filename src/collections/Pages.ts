import type { CollectionConfig } from 'payload'

export const Pages: CollectionConfig = {
  slug: 'pages',
  access: {
    read: () => true,
    create: ({ req: { user } }) => Boolean(user),
    update: ({ req: { user } }) => Boolean(user),
    delete: ({ req: { user } }) => Boolean(user),
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'status', 'updatedAt'],
    preview: (doc) => {
      if (doc?.slug) {
        return `${process.env.PAYLOAD_PUBLIC_FRONTEND_URL}/${doc.slug}`
      }
      return null
    },
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100,
      },
    },
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      localized: true,
    },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      admin: {
        position: 'sidebar',
      },
      hooks: {
        beforeValidate: [
          ({ value, data }) => {
            if (!value && data?.title) {
              return data.title
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '')
            }
            return value
          },
        ],
      },
    },
    {
      name: 'layout',
      type: 'select',
      options: [
        { label: 'Default', value: 'default' },
        { label: 'Full Width', value: 'full' },
        { label: 'With Sidebar', value: 'sidebar' },
        { label: 'Landing', value: 'landing' },
      ],
      defaultValue: 'default',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'content',
      type: 'richText',
      localized: true,
    },
    {
      name: 'blocks',
      type: 'blocks',
      blocks: [
        // Hero Block
        {
          slug: 'hero',
          fields: [
            {
              name: 'heading',
              type: 'text',
              required: true,
            },
            {
              name: 'subheading',
              type: 'textarea',
            },
            {
              name: 'ctaText',
              type: 'text',
            },
            {
              name: 'ctaLink',
              type: 'text',
            },
            {
              name: 'background',
              type: 'upload',
              relationTo: 'media',
            },
            {
              name: 'overlay',
              type: 'checkbox',
              defaultValue: false,
            },
          ],
        },
        // Content Block
        {
          slug: 'content',
          fields: [
            {
              name: 'heading',
              type: 'text',
            },
            {
              name: 'content',
              type: 'richText',
              required: true,
            },
            {
              name: 'columns',
              type: 'select',
              options: [
                { label: '1', value: '1' },
                { label: '2', value: '2' },
                { label: '3', value: '3' },
              ],
              defaultValue: '1',
            },
          ],
        },
        // Image Grid Block
        {
          slug: 'imageGrid',
          fields: [
            {
              name: 'heading',
              type: 'text',
            },
            {
              name: 'images',
              type: 'array',
              fields: [
                {
                  name: 'image',
                  type: 'upload',
                  relationTo: 'media',
                  required: true,
                },
                {
                  name: 'caption',
                  type: 'text',
                },
                {
                  name: 'link',
                  type: 'text',
                },
              ],
            },
            {
              name: 'columns',
              type: 'select',
              options: [
                { label: '2', value: '2' },
                { label: '3', value: '3' },
                { label: '4', value: '4' },
              ],
              defaultValue: '3',
            },
          ],
        },
        // Feature Block
        {
          slug: 'features',
          fields: [
            {
              name: 'heading',
              type: 'text',
            },
            {
              name: 'description',
              type: 'textarea',
            },
            {
              name: 'features',
              type: 'array',
              fields: [
                {
                  name: 'icon',
                  type: 'text',
                  admin: {
                    description: 'Lucide icon name (e.g., Zap, Shield, Code)',
                  },
                },
                {
                  name: 'title',
                  type: 'text',
                  required: true,
                },
                {
                  name: 'description',
                  type: 'textarea',
                },
              ],
            },
          ],
        },
        // Latest Posts Block
        {
          slug: 'latestPosts',
          fields: [
            {
              name: 'heading',
              type: 'text',
              defaultValue: 'Latest Articles',
            },
            {
              name: 'count',
              type: 'number',
              defaultValue: 3,
            },
            {
              name: 'showExcerpt',
              type: 'checkbox',
              defaultValue: true,
            },
            {
              name: 'showDate',
              type: 'checkbox',
              defaultValue: true,
            },
            {
              name: 'showReadTime',
              type: 'checkbox',
              defaultValue: true,
            },
          ],
        },
        // Newsletter Block
        {
          slug: 'newsletter',
          fields: [
            {
              name: 'heading',
              type: 'text',
              defaultValue: 'Subscribe to our newsletter',
            },
            {
              name: 'description',
              type: 'textarea',
              defaultValue: 'Get the latest articles delivered to your inbox.',
            },
            {
              name: 'placeholder',
              type: 'text',
              defaultValue: 'Enter your email',
            },
            {
              name: 'buttonText',
              type: 'text',
              defaultValue: 'Subscribe',
            },
          ],
        },
        // Code Example Block
        {
          slug: 'code',
          fields: [
            {
              name: 'title',
              type: 'text',
            },
            {
              name: 'language',
              type: 'select',
              options: [
                { label: 'TypeScript', value: 'typescript' },
                { label: 'JavaScript', value: 'javascript' },
                { label: 'Python', value: 'python' },
                { label: 'Rust', value: 'rust' },
                { label: 'Go', value: 'go' },
                { label: 'Bash', value: 'bash' },
                { label: 'SQL', value: 'sql' },
                { label: 'JSON', value: 'json' },
                { label: 'YAML', value: 'yaml' },
                { label: 'Markdown', value: 'markdown' },
                { label: 'CSS', value: 'css' },
                { label: 'HTML', value: 'html' },
              ],
              defaultValue: 'typescript',
            },
            {
              name: 'code',
              type: 'textarea',
              required: true,
            },
            {
              name: 'filename',
              type: 'text',
            },
            {
              name: 'showLineNumbers',
              type: 'checkbox',
              defaultValue: true,
            },
            {
              name: 'highlight',
              type: 'text',
              admin: {
                description: 'Comma-separated line numbers to highlight',
              },
            },
          ],
        },
        // Embed Block
        {
          slug: 'embed',
          fields: [
            {
              name: 'title',
              type: 'text',
            },
            {
              name: 'url',
              type: 'text',
              required: true,
              admin: {
                description: 'YouTube, Twitter, GitHub, CodePen, or any embed URL',
              },
            },
            {
              name: 'caption',
              type: 'textarea',
            },
          ],
        },
      ],
    },
    {
      name: 'status',
      type: 'select',
      options: [
        { label: 'Draft', value: 'draft' },
        { label: 'Published', value: 'published' },
        { label: 'Scheduled', value: 'scheduled' },
        { label: 'Archived', value: 'archived' },
      ],
      defaultValue: 'draft',
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'meta',
      type: 'group',
      fields: [
        {
          name: 'title',
          type: 'text',
          admin: {
            description: 'Override page title for SEO',
          },
        },
        {
          name: 'description',
          type: 'textarea',
          admin: {
            description: 'Meta description for SEO',
          },
        },
        {
          name: 'keywords',
          type: 'array',
          fields: [
            {
              name: 'keyword',
              type: 'text',
            },
          ],
        },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Open Graph image (1200x630px)',
          },
        },
        {
          name: 'noIndex',
          type: 'checkbox',
          defaultValue: false,
        },
        {
          name: 'noFollow',
          type: 'checkbox',
          defaultValue: false,
        },
      ],
    },
    {
      name: 'showInMenu',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Show in navigation menu',
      },
    },
    {
      name: 'menuOrder',
      type: 'number',
      defaultValue: 0,
      admin: {
        position: 'sidebar',
        description: 'Menu position (lower = earlier)',
      },
    },
  ],
}
