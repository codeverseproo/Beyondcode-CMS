import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'
import path from 'path'
import { Users } from './collections/Users'
import { Posts } from './collections/Posts'
import { Categories } from './collections/Categories'
import { Authors } from './collections/Authors'
import { Media } from './collections/Media'
import { Comments } from './collections/Comments'
import { Subscribers } from './collections/Subscribers'
import { Tags } from './collections/Tags'
import { Pages } from './collections/Pages'
import { Navigation } from './collections/Navigation'
import { Redirects } from './collections/Redirects'
import { NewsletterIssues } from './collections/NewsletterIssues'
import { globals } from './globals'
import { subscribeHandler, verifyHandler, unsubscribeHandler } from './endpoints/newsletter'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: '- Beyond IT Admin',
    },
  },
  collections: [Users, Posts, Categories, Authors, Media, Comments, Subscribers, Tags, Pages, Navigation, Redirects, NewsletterIssues],
  globals,
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URI || 'postgres://codeversepro@localhost:5432/payload',
    },
    push: false, // Disable auto-push to avoid interactive prompts
  }),
  editor: lexicalEditor(),
  secret: (() => {
    const secret = process.env.PAYLOAD_SECRET
    if (!secret || secret.length < 32) {
      throw new Error(
        'PAYLOAD_SECRET must be set to a secure random string of at least 32 characters.\n' +
        'Generate with: openssl rand -base64 32'
      )
    }
    return secret
  })(),
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  graphQL: {
    schemaOutputFile: path.resolve(dirname, 'generated-schema.graphql'),
    disable: false,
  },
  upload: {
    limits: {
      fileSize: 5000000, // 5MB
    },
  },
  localization: {
    locales: ['en'],
    defaultLocale: 'en',
    fallback: true,
  },
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || 'http://localhost:3001',
  cors: [
    process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'http://localhost:4321',
    'http://localhost:4321',
    'https://localhost:4321',
  ].filter(Boolean),
  csrf: [
    process.env.PAYLOAD_PUBLIC_FRONTEND_URL || 'http://localhost:4321',
    'http://localhost:4321',
    'https://localhost:4321',
  ].filter(Boolean),
  endpoints: [
    {
      path: '/newsletter/subscribe',
      method: 'post',
      handler: subscribeHandler,
    },
    {
      path: '/newsletter/verify',
      method: 'get',
      handler: verifyHandler,
    },
    {
      path: '/newsletter/unsubscribe',
      method: 'get',
      handler: unsubscribeHandler,
    },
  ],
  plugins: [
    // S3 Storage for Media - works with Cloudflare R2
    s3Storage({
      collections: {
        media: {
          prefix: 'media',
        },
      },
      bucket: process.env.R2_BUCKET || 'beyondit-blog',
      config: {
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID || '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || '',
        },
        region: 'auto',
        endpoint: process.env.R2_ENDPOINT || '',
      },
    }),
  ],
})
