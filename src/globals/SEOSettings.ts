import type { GlobalConfig } from 'payload'

export const SEOSettings: GlobalConfig = {
  slug: 'seo-settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  admin: {
    description: 'Configure SEO settings and defaults',
  },
  fields: [
    {
      name: 'general',
      type: 'group',
      fields: [
        {
          name: 'titleTemplate',
          type: 'text',
          defaultValue: '%s | Beyond IT',
          admin: {
            description: 'Template for page titles. Use %s for the page title.',
          },
        },
        {
          name: 'titleSeparator',
          type: 'text',
          defaultValue: ' | ',
        },
        {
          name: 'robots',
          type: 'select',
          options: [
            { label: 'index, follow', value: 'index, follow' },
            { label: 'noindex, follow', value: 'noindex, follow' },
            { label: 'index, nofollow', value: 'index, nofollow' },
            { label: 'noindex, nofollow', value: 'noindex, nofollow' },
          ],
          defaultValue: 'index, follow',
        },
        {
          name: 'language',
          type: 'select',
          options: [
            { label: 'English (US)', value: 'en-US' },
            { label: 'English (UK)', value: 'en-GB' },
            { label: 'Spanish', value: 'es' },
            { label: 'French', value: 'fr' },
            { label: 'German', value: 'de' },
            { label: 'Italian', value: 'it' },
            { label: 'Portuguese', value: 'pt' },
            { label: 'Dutch', value: 'nl' },
            { label: 'Russian', value: 'ru' },
            { label: 'Chinese', value: 'zh' },
            { label: 'Japanese', value: 'ja' },
            { label: 'Korean', value: 'ko' },
          ],
          defaultValue: 'en-US',
        },
        {
          name: 'charset',
          type: 'text',
          defaultValue: 'UTF-8',
        },
      ],
    },
    {
      name: 'verification',
      type: 'group',
      fields: [
        {
          name: 'google',
          type: 'text',
          admin: {
            description: 'Google Search Console verification code',
          },
        },
        {
          name: 'bing',
          type: 'text',
          admin: {
            description: 'Bing Webmaster Tools verification code',
          },
        },
        {
          name: 'yandex',
          type: 'text',
          admin: {
            description: 'Yandex Webmaster verification code',
          },
        },
      ],
    },
    {
      name: 'jsonLd',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'organization',
          type: 'group',
          fields: [
            {
              name: 'name',
              type: 'text',
              defaultValue: 'Beyond IT',
            },
            {
              name: 'url',
              type: 'text',
              defaultValue: 'https://beyondit.blog',
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description: 'Organization logo (recommended: 600x60px)',
              },
            },
            {
              name: 'description',
              type: 'textarea',
            },
            {
              name: 'sameAs',
              type: 'array',
              fields: [
                {
                  name: 'url',
                  type: 'text',
                  admin: {
                    description: 'Social profile URL',
                  },
                },
              ],
            },
          ],
        },
        {
          name: 'publisher',
          type: 'group',
          fields: [
            {
              name: 'name',
              type: 'text',
              defaultValue: 'Beyond IT',
            },
            {
              name: 'logo',
              type: 'upload',
              relationTo: 'media',
            },
          ],
        },
      ],
    },
    {
      name: 'openGraph',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'siteName',
          type: 'text',
          defaultValue: 'Beyond IT',
        },
        {
          name: 'type',
          type: 'select',
          options: [
            { label: 'Website', value: 'website' },
            { label: 'Blog', value: 'blog' },
            { label: 'Article', value: 'article' },
          ],
          defaultValue: 'blog',
        },
        {
          name: 'locale',
          type: 'text',
          defaultValue: 'en_US',
        },
        {
          name: 'defaultImage',
          type: 'upload',
          relationTo: 'media',
          admin: {
            description: 'Default Open Graph image (1200x630px recommended)',
          },
        },
        {
          name: 'twitter',
          type: 'group',
          fields: [
            {
              name: 'card',
              type: 'select',
              options: [
                { label: 'Summary', value: 'summary' },
                { label: 'Summary Large Image', value: 'summary_large_image' },
              ],
              defaultValue: 'summary_large_image',
            },
            {
              name: 'site',
              type: 'text',
              admin: {
                description: 'Twitter site handle (with @)',
              },
            },
            {
              name: 'creator',
              type: 'text',
              admin: {
                description: 'Content creator handle (with @)',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'sitemap',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'exclude',
          type: 'array',
          fields: [
            {
              name: 'path',
              type: 'text',
              admin: {
                description: 'Path to exclude (e.g., /admin, /private)',
              },
            },
          ],
        },
        {
          name: 'priority',
          type: 'group',
          fields: [
            {
              name: 'homepage',
              type: 'number',
              defaultValue: 1.0,
              min: 0,
              max: 1,
            },
            {
              name: 'posts',
              type: 'number',
              defaultValue: 0.8,
              min: 0,
              max: 1,
            },
            {
              name: 'pages',
              type: 'number',
              defaultValue: 0.6,
              min: 0,
              max: 1,
            },
            {
              name: 'categories',
              type: 'number',
              defaultValue: 0.4,
              min: 0,
              max: 1,
            },
          ],
        },
        {
          name: 'changeFrequency',
          type: 'select',
          options: [
            { label: 'Always', value: 'always' },
            { label: 'Hourly', value: 'hourly' },
            { label: 'Daily', value: 'daily' },
            { label: 'Weekly', value: 'weekly' },
            { label: 'Monthly', value: 'monthly' },
            { label: 'Yearly', value: 'yearly' },
            { label: 'Never', value: 'never' },
          ],
          defaultValue: 'weekly',
        },
      ],
    },
    {
      name: 'robotsTxt',
      type: 'group',
      fields: [
        {
          name: 'content',
          type: 'textarea',
          defaultValue: `User-agent: *
Allow: /
Sitemap: https://beyondit.blog/sitemap.xml`,
          admin: {
            description: 'Custom robots.txt content (optional)',
          },
        },
        {
          name: 'aiCrawlers',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Add rules for AI crawlers (GPTBot, Claude-Web, etc.)',
          },
        },
      ],
    },
    {
      name: 'advanced',
      type: 'group',
      fields: [
        {
          name: 'canonicalTrailingSlash',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Add trailing slash to canonical URLs',
          },
        },
        {
          name: 'wwwRedirect',
          type: 'select',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Redirect www to non-www', value: 'to-non-www' },
            { label: 'Redirect non-www to www', value: 'to-www' },
          ],
          defaultValue: 'none',
        },
        {
          name: 'httpsRedirect',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Redirect HTTP to HTTPS',
          },
        },
        {
          name: 'preloadAssets',
          type: 'array',
          fields: [
            {
              name: 'url',
              type: 'text',
              admin: {
                description: 'Asset URL to preload',
              },
            },
            {
              name: 'as',
              type: 'select',
              options: [
                { label: 'Font', value: 'font' },
                { label: 'Image', value: 'image' },
                { label: 'Script', value: 'script' },
                { label: 'Style', value: 'style' },
              ],
            },
          ],
        },
      ],
    },
  ],
}
