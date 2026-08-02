import type { Payload } from 'payload'
import fs from 'fs'
import path from 'path'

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

export async function seedBeyondITBlog(payload: Payload) {
  console.log('🚀 Starting BeyondITBlog seed...')

  // Load seed data
  const importData: ImportData = JSON.parse(fs.readFileSync(SEED_DATA_PATH, 'utf-8'))
  
  console.log(`📊 Found:`)
  console.log(`   - ${importData.posts.length} posts`)
  console.log(`   - ${importData.authors.length} authors`)
  console.log(`   - ${importData.tags.length} tags`)
  console.log(`   - ${importData.categories.length} categories`)

  // Step 1: Create Authors
  console.log('\n👤 Creating Authors...')
  const authorMap = new Map<string, string>()
  
  for (const author of importData.authors) {
    try {
      // Check if exists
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
    } catch (error) {
      console.log(`  ❌ Failed to create author ${author.name}: ${error}`)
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
    } catch (error) {
      console.log(`  ❌ Failed to create tag ${tag.name}: ${error}`)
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
    } catch (error) {
      console.log(`  ❌ Failed to create category ${category.name}: ${error}`)
    }
  }

  // Step 4: Create Posts
  console.log('\n📝 Creating Posts...')
  let successCount = 0
  let failCount = 0
  
  for (const post of importData.posts) {
    try {
      // Check if exists
      const existing = await payload.find({
        collection: 'posts',
        where: { slug: { equals: post.slug } },
      })
      
      if (existing.docs.length > 0) {
        console.log(`  ✓ Post exists: ${post.slug}`)
        continue
      }
      
      // Get relationships
      const authorId = authorMap.get(post.author)
      const categoryId = categoryMap.get(post.category)
      const tagIds = post.tags.map(t => tagMap.get(t)).filter(Boolean) as string[]
      
      // Parse dates
      const publishedDate = new Date(post.publishedAt).toISOString()
      const updatedDate = new Date(post.updatedAt).toISOString()
      
      // Process content - convert to lexical format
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
      
      const result = await payload.create({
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
            image: post.bannerUrl,
          },
        } as any,
      })
      
      successCount++
      if (successCount % 10 === 0) {
        console.log(`  ✅ Created ${successCount} posts...`)
      }
    } catch (error) {
      failCount++
      console.log(`  ❌ Failed to create post ${post.slug}: ${error}`)
    }
  }
  
  console.log(`\n✅ Successfully created ${successCount} posts`)
  if (failCount > 0) {
    console.log(`❌ Failed to create ${failCount} posts`)
  }
  
  console.log('\n🎉 Seed complete!')
}
