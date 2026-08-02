import type { GlobalConfig } from 'payload'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  fields: [
    {
      name: 'siteName',
      type: 'text',
      required: true,
      defaultValue: 'Beyond IT',
      admin: {
        description: 'The name of your blog',
      },
    },
    {
      name: 'siteTagline',
      type: 'text',
      defaultValue: 'Technology insights and tutorials',
      admin: {
        description: 'A short tagline for SEO',
      },
    },
    {
      name: 'siteDescription',
      type: 'textarea',
      required: true,
      defaultValue: 'Personal tech blog covering modern web development, AI, and software engineering.',
      admin: {
        description: 'Meta description for SEO (150-160 characters)',
      },
    },
    {
      name: 'siteUrl',
      type: 'text',
      required: true,
      defaultValue: 'https://beyondit.blog',
      admin: {
        description: 'Your site URL (used for canonical URLs)',
      },
    },
    {
      name: 'logo',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Site logo (recommended: 200x200px)',
      },
    },
    {
      name: 'favicon',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Site favicon (ICO or PNG, 32x32px)',
      },
    },
    {
      name: 'social',
      type: 'group',
      fields: [
        {
          name: 'twitter',
          type: 'text',
          admin: {
            description: 'Twitter/X handle (without @)',
          },
        },
        {
          name: 'github',
          type: 'text',
          admin: {
            description: 'GitHub username',
          },
        },
        {
          name: 'linkedin',
          type: 'text',
          admin: {
            description: 'LinkedIn profile URL',
          },
        },
        {
          name: 'youtube',
          type: 'text',
          admin: {
            description: 'YouTube channel URL',
          },
        },
        {
          name: 'rss',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Enable RSS feed',
          },
        },
      ],
    },
    {
      name: 'author',
      type: 'group',
      fields: [
        {
          name: 'name',
          type: 'text',
          required: true,
          admin: {
            description: 'Default author name',
          },
        },
        {
          name: 'email',
          type: 'email',
          required: true,
          admin: {
            description: 'Contact email',
          },
        },
        {
          name: 'bio',
          type: 'textarea',
          admin: {
            description: 'Author bio for about page',
          },
        },
        {
          name: 'avatar',
          type: 'upload',
          relationTo: 'media',
        },
      ],
    },
    {
      name: 'pagination',
      type: 'group',
      fields: [
        {
          name: 'postsPerPage',
          type: 'number',
          required: true,
          defaultValue: 10,
          min: 1,
          max: 100,
        },
        {
          name: 'relatedPostsCount',
          type: 'number',
          defaultValue: 3,
          min: 0,
          max: 10,
        },
      ],
    },
    {
      name: 'maintenance',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Enable maintenance mode',
          },
        },
        {
          name: 'message',
          type: 'textarea',
          defaultValue: 'We\'re currently performing maintenance. Please check back soon.',
        },
      ],
    },
  ],
}
