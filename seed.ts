import { getPayload } from 'payload'
import config from './src/payload.config'
import fs from 'fs'
import { seedRedirects } from './src/seed/redirects'

const SEED_DATA_PATH = '/Users/codeversepro/Documents/test/blogcmd/migration-output/import-ready.json'

interface ImportData {
  metadata: {
    importedAt: string
    totalPosts: number
    source: string
  }
  posts: Array<{
    title: string
    slug: string
    description: string
    content: string
    publishedAt: string
    updatedAt: string
    author: string
    isPublished: boolean
    tags: string[]
    category: string
    bannerUrl: string | null
    externalImages: string[]
  }>
  authors: Array<{ name: string; slug: string }>
  tags: Array<{ name: string; slug: string }>
  categories: Array<{ name: string; slug: string }>
}

async function seed() {
  console.log('🚀 Starting BeyondITBlog seed...\n')
  
  // Initialize Payload
  const payload = await getPayload({ config })
  
  // Load seed data
  const importData: ImportData = JSON.parse(fs.readFileSync(SEED_DATA_PATH, 'utf-8'))
  
  console.log(`📊 Found:`)
  console.log(`   - ${importData.posts.length} posts`)
  console.log(`   - ${importData.authors.length} authors`)
  console.log(`   - ${importData.tags.length} tags`)
  console.log(`   - ${importData.categories.length} categories\n`)

  // Step 1: Create Authors
  console.log('👤 Creating Authors...')
  const authorMap = new Map<string, string>()
  
  for (const author of importData.authors) {
    try {
      const existing = await payload.find({
        collection: 'authors',
        where: { slug: { equals: author.slug } },
      })
      
      if (existing.docs.length > 0) {
        console.log(`  ✓ Author exists: ${author.name}`)
        authorMap.set(author.name, String(existing.docs[0].id))
        continue
      }
      
      const result = await payload.create({
        collection: 'authors',
        data: {
          name: author.name,
          slug: author.slug,
          bio: '',
        },
      })
      
      console.log(`  ✅ Created author: ${author.name}`)
      authorMap.set(author.name, String(result.id))
    } catch (error: any) {
      console.log(`  ❌ Failed to create author ${author.name}: ${error.message}`)
    }
  }

  // Step 2: Create Tags
  console.log('\n🏷️  Creating Tags...')
  const tagMap = new Map<string, string>()
  
  for (const tag of importData.tags) {
    try {
      const existing = await payload.find({
        collection: 'tags',
        where: { slug: { equals: tag.slug } },
      })
      
      if (existing.docs.length > 0) {
        console.log(`  ✓ Tag exists: ${tag.name}`)
        tagMap.set(tag.name, String(existing.docs[0].id))
        continue
      }
      
      const result = await payload.create({
        collection: 'tags',
        data: {
          name: tag.name,
          slug: tag.slug,
          description: '',
        },
      })
      
      console.log(`  ✅ Created tag: ${tag.name}`)
      tagMap.set(tag.name, String(result.id))
    } catch (error: any) {
      console.log(`  ❌ Failed to create tag ${tag.name}: ${error.message}`)
    }
  }

  // Step 3: Create Categories
  console.log('\n📁 Creating Categories...')
  const categoryMap = new Map<string, string>()
  
  for (const category of importData.categories) {
    try {
      const existing = await payload.find({
        collection: 'categories',
        where: { slug: { equals: category.slug } },
      })
      
      if (existing.docs.length > 0) {
        console.log(`  ✓ Category exists: ${category.name}`)
        categoryMap.set(category.name, String(existing.docs[0].id))
        continue
      }
      
      const result = await payload.create({
        collection: 'categories',
        data: {
          name: category.name,
          slug: category.slug,
          description: '',
        },
      })
      
      console.log(`  ✅ Created category: ${category.name}`)
      categoryMap.set(category.name, String(result.id))
    } catch (error: any) {
      console.log(`  ❌ Failed to create category ${category.name}: ${error.message}`)
    }
  }

  // Step 4: Create Posts
  console.log('\n📝 Creating Posts...')
  let successCount = 0
  let failCount = 0
  
  for (const post of importData.posts) {
    try {
      const existing = await payload.find({
        collection: 'posts',
        where: { slug: { equals: post.slug } },
      })
      
      if (existing.docs.length > 0) {
        console.log(`  ✓ Post exists: ${post.slug}`)
        continue
      }
      
      const authorId = authorMap.get(post.author)
      const categoryId = categoryMap.get(post.category)
      const tagIds = post.tags.map(t => tagMap.get(t)).filter(Boolean) as string[]
      
      const publishedDate = new Date(post.publishedAt).toISOString()
      const updatedDate = new Date(post.updatedAt).toISOString()
      
      // Process content
      const processedContent = {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              children: [
                {
                  type: 'text',
                  text: post.content
                    .replace(/<AdSlot[^>]*\/>/g, '')
                    .replace(/<Image[^>]*\/>/g, '[Image]')
                    .replace(/<[^>]+>/g, '')
                    .slice(0, 50000),
                },
              ],
            },
          ],
        },
      }
      
      await payload.create({
        collection: 'posts',
        data: {
          title: post.title,
          slug: post.slug,
          excerpt: post.description,
          content: processedContent as any,
          publishedAt: publishedDate,
          updatedAt: updatedDate,
          status: post.isPublished ? 'published' : 'draft',
          featured: false,
          author: authorId,
          categories: categoryId ? [categoryId] : [],
          tags: tagIds,
          meta: {
            title: post.title,
            description: post.description,
            // Note: meta.image requires a media ID, not URL
            // We'll set this manually in admin or via separate upload
          },
        } as any,
      })
      
      successCount++
      if (successCount % 10 === 0) {
        console.log(`  ✅ Created ${successCount} posts...`)
      }
    } catch (error: any) {
      failCount++
      console.log(`  ❌ Failed to create post ${post.slug}: ${error.message}`)
    }
  }
  
  console.log(`\n✅ Successfully created ${successCount} posts`)
  if (failCount > 0) {
    console.log(`❌ Failed to create ${failCount} posts`)
  }
  
  // Create default redirects
  await seedRedirects()
  
  console.log('\n🎉 Seed complete!')
  process.exit(0)
}

seed().catch((error) => {
  console.error('❌ Seed failed:', error)
  process.exit(1)
})
