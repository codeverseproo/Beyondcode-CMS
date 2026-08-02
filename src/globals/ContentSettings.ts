import type { GlobalConfig } from 'payload'

export const ContentSettings: GlobalConfig = {
  slug: 'content-settings',
  access: {
    read: () => true,
    update: ({ req: { user } }) => Boolean(user),
  },
  admin: {
    description: 'Configure content editor and publishing settings',
  },
  fields: [
    {
      name: 'editor',
      type: 'group',
      fields: [
        {
          name: 'toolbar',
          type: 'array',
          fields: [
            {
              name: 'feature',
              type: 'select',
              options: [
                { label: 'Bold', value: 'bold' },
                { label: 'Italic', value: 'italic' },
                { label: 'Underline', value: 'underline' },
                { label: 'Strikethrough', value: 'strikethrough' },
                { label: 'Code', value: 'code' },
                { label: 'Code Block', value: 'codeBlock' },
                { label: 'Heading 1', value: 'h1' },
                { label: 'Heading 2', value: 'h2' },
                { label: 'Heading 3', value: 'h3' },
                { label: 'Heading 4', value: 'h4' },
                { label: 'Heading 5', value: 'h5' },
                { label: 'Heading 6', value: 'h6' },
                { label: 'Blockquote', value: 'blockquote' },
                { label: 'Ordered List', value: 'orderedList' },
                { label: 'Unordered List', value: 'unorderedList' },
                { label: 'Link', value: 'link' },
                { label: 'Image', value: 'image' },
                { label: 'Upload', value: 'upload' },
                { label: 'Video', value: 'video' },
                { label: 'Embed', value: 'embed' },
                { label: 'Table', value: 'table' },
                { label: 'Horizontal Rule', value: 'horizontalRule' },
                { label: 'Align Left', value: 'alignLeft' },
                { label: 'Align Center', value: 'alignCenter' },
                { label: 'Align Right', value: 'alignRight' },
                { label: 'Align Justify', value: 'alignJustify' },
                { label: 'Text Color', value: 'textColor' },
                { label: 'Background Color', value: 'backgroundColor' },
                { label: 'Subscript', value: 'subscript' },
                { label: 'Superscript', value: 'superscript' },
                { label: 'Clear Formatting', value: 'clearFormatting' },
                { label: 'Undo', value: 'undo' },
                { label: 'Redo', value: 'redo' },
              ],
            },
          ],
          defaultValue: [
            { feature: 'bold' },
            { feature: 'italic' },
            { feature: 'heading2' },
            { feature: 'heading3' },
            { feature: 'blockquote' },
            { feature: 'codeBlock' },
            { feature: 'unorderedList' },
            { feature: 'orderedList' },
            { feature: 'link' },
            { feature: 'upload' },
            { feature: 'horizontalRule' },
          ],
        },
        {
          name: 'markdown',
          type: 'group',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              defaultValue: false,
              admin: {
                description: 'Enable Markdown editing mode (toggle in editor)',
              },
            },
            {
              name: 'defaultMode',
              type: 'select',
              options: [
                { label: 'Rich Text', value: 'rich' },
                { label: 'Markdown', value: 'markdown' },
              ],
              defaultValue: 'rich',
              admin: {
                condition: (data) => data?.editor?.markdown?.enabled,
              },
            },
          ],
        },
        {
          name: 'autosave',
          type: 'group',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              defaultValue: true,
            },
            {
              name: 'interval',
              type: 'number',
              defaultValue: 30000,
              min: 5000,
              max: 300000,
              admin: {
                description: 'Autosave interval in milliseconds (30000 = 30s)',
              },
            },
          ],
        },
        {
          name: 'spellCheck',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'wordCount',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Show word count in editor',
          },
        },
      ],
    },
    {
      name: 'publishing',
      type: 'group',
      fields: [
        {
          name: 'workflow',
          type: 'select',
          options: [
            { label: 'Simple (Draft → Published)', value: 'simple' },
            { label: 'Standard (Draft → Scheduled → Published)', value: 'standard' },
            { label: 'Full (Draft → Review → Scheduled → Published → Archived)', value: 'full' },
          ],
          defaultValue: 'standard',
          admin: {
            description: 'Content workflow for posts',
          },
        },
        {
          name: 'scheduledPublishing',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Enable future date publishing',
          },
        },
        {
          name: 'autoSlug',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Auto-generate slug from title',
          },
        },
        {
          name: 'defaultStatus',
          type: 'select',
          options: [
            { label: 'Draft', value: 'draft' },
            { label: 'Published', value: 'published' },
          ],
          defaultValue: 'draft',
        },
        {
          name: 'preview',
          type: 'group',
          fields: [
            {
              name: 'enabled',
              type: 'checkbox',
              defaultValue: true,
            },
            {
              name: 'expiresIn',
              type: 'number',
              defaultValue: 24,
              min: 1,
              max: 168,
              admin: {
                description: 'Preview link expiration in hours',
              },
            },
          ],
        },
      ],
    },
    {
      name: 'images',
      type: 'group',
      fields: [
        {
          name: 'lazyLoading',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'placeholder',
          type: 'select',
          options: [
            { label: 'None', value: 'none' },
            { label: 'Blur', value: 'blur' },
            { label: 'Color', value: 'color' },
            { label: 'LQIP', value: 'lqip' },
          ],
          defaultValue: 'blur',
          admin: {
            description: 'Image loading placeholder',
          },
        },
        {
          name: 'lightbox',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Enable click-to-expand for images',
          },
        },
        {
          name: 'captions',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
    {
      name: 'code',
      type: 'group',
      fields: [
        {
          name: 'syntaxHighlighting',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'lineNumbers',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'copyButton',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'theme',
          type: 'select',
          options: [
            { label: 'GitHub Dark', value: 'github-dark' },
            { label: 'GitHub Light', value: 'github-light' },
            { label: 'Dracula', value: 'dracula' },
            { label: 'One Dark', value: 'one-dark' },
            { label: 'Night Owl', value: 'night-owl' },
          ],
          defaultValue: 'github-dark',
        },
        {
          name: 'languages',
          type: 'array',
          fields: [
            {
              name: 'language',
              type: 'text',
              admin: {
                description: 'Language identifier (e.g., typescript, python, rust)',
              },
            },
          ],
          defaultValue: [
            { language: 'typescript' },
            { language: 'javascript' },
            { language: 'python' },
            { language: 'rust' },
            { language: 'go' },
            { language: 'bash' },
            { language: 'sql' },
            { language: 'json' },
            { language: 'yaml' },
            { language: 'markdown' },
          ],
        },
      ],
    },
    {
      name: 'embeds',
      type: 'group',
      fields: [
        {
          name: 'youtube',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'twitter',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'github',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'codepen',
          type: 'checkbox',
          defaultValue: true,
        },
        {
          name: 'iframe',
          type: 'checkbox',
          defaultValue: false,
          admin: {
            description: 'Allow iframe embeds (security consideration)',
          },
        },
      ],
    },
    {
      name: 'glossary',
      type: 'group',
      fields: [
        {
          name: 'enabled',
          type: 'checkbox',
          defaultValue: true,
          admin: {
            description: 'Auto-link glossary terms in content',
          },
        },
        {
          name: 'terms',
          type: 'array',
          admin: {
            condition: (data) => data?.glossary?.enabled,
          },
          fields: [
            {
              name: 'term',
              type: 'text',
              required: true,
            },
            {
              name: 'definition',
              type: 'textarea',
              required: true,
            },
            {
              name: 'url',
              type: 'text',
              admin: {
                description: 'Optional link to more info',
              },
            },
          ],
        },
      ],
    },
  ],
}
