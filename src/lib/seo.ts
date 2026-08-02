import type { Payload } from 'payload'

interface SiteConfig {
  siteUrl: string
  siteName: string
  siteDescription: string
}

async function getSiteConfig(payload: Payload): Promise<SiteConfig> {
  try {
    const siteSettings = await payload.findGlobal({
      slug: 'site-settings',
    })
    
    return {
      siteUrl: siteSettings.siteUrl || 'https://beyondit.blog',
      siteName: siteSettings.siteName || 'Beyond IT',
      siteDescription: siteSettings.siteDescription || 'Technology insights and tutorials',
    }
  } catch {
    return {
      siteUrl: 'https://beyondit.blog',
      siteName: 'Beyond IT',
      siteDescription: 'Technology insights and tutorials',
    }
  }
}

// Generate robots.txt
export async function generateRobotsTxt(payload: Payload): Promise<string> {
  const config = await getSiteConfig(payload)
  
  let robotsTxt = `User-agent: *\n`
  robotsTxt += `Disallow: /admin\n`
  robotsTxt += `Disallow: /api\n`
  robotsTxt += `\n`
  
  // Allow main content
  robotsTxt += `Allow: /\n`
  robotsTxt += `Allow: /blog/\n`
  robotsTxt += `\n`
  
  // AI crawlers (can be configured)
  try {
    const seoSettings = await payload.findGlobal({ slug: 'seo-settings' })
    if (seoSettings.robotsTxt?.aiCrawlers !== false) {
      robotsTxt += `# AI Crawlers\n`
      robotsTxt += `User-agent: GPTBot\n`
      robotsTxt += `User-agent: ChatGPT-User\n`
      robotsTxt += `User-agent: Claude-Web\n`
      robotsTxt += `User-agent: anthropic-ai\n`
      robotsTxt += `User-agent: BingPreview\n`
      robotsTxt += `Allow: /\n`
      robotsTxt += `\n`
    }
  } catch {
    // Default: allow AI crawlers
    robotsTxt += `# AI Crawlers\n`
    robotsTxt += `User-agent: GPTBot\nUser-agent: Claude-Web\nAllow: /\n\n`
  }
  
  // Custom rules
  try {
    const seoSettings = await payload.findGlobal({ slug: 'seo-settings' })
    if (seoSettings.robotsTxt?.content) {
      robotsTxt += `# Custom rules\n`
      robotsTxt += seoSettings.robotsTxt.content
      robotsTxt += `\n\n`
    }
  } catch {
    // No custom rules
  }
  
  // Sitemap
  robotsTxt += `Sitemap: ${config.siteUrl}/sitemap.xml`
  
  return robotsTxt
}

// Generate sitemap.xml
export async function generateSitemap(payload: Payload): Promise<string> {
  const config = await getSiteConfig(payload)
  const now = new Date().toISOString()
  
  let sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n`
  sitemap += `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n`
  
  // Get SEO settings for priorities
  let priorities: any = {}
  try {
    const seoSettings = await payload.findGlobal({ slug: 'seo-settings' })
    priorities = seoSettings.sitemap?.priority || {}
  } catch {
    priorities = {
      homepage: 1.0,
      posts: 0.8,
      pages: 0.6,
      categories: 0.4,
    }
  }
  
  // Homepage
  sitemap += `  <url>\n`
  sitemap += `    <loc>${config.siteUrl}/</loc>\n`
  sitemap += `    <lastmod>${now}</lastmod>\n`
  sitemap += `    <changefreq>daily</changefreq>\n`
  sitemap += `    <priority>${priorities.homepage || 1.0}</priority>\n`
  sitemap += `  </url>\n`
  
  // Blog index
  sitemap += `  <url>\n`
  sitemap += `    <loc>${config.siteUrl}/blog</loc>\n`
  sitemap += `    <lastmod>${now}</lastmod>\n`
  sitemap += `    <changefreq>daily</changefreq>\n`
  sitemap += `    <priority>${priorities.posts || 0.8}</priority>\n`
  sitemap += `  </url>\n`
  
  // Published posts
  try {
    const posts = await payload.find({
      collection: 'posts',
      where: {
        workflow: {
          equals: 'published',
        },
      },
      limit: 1000,
      depth: 0,
    })
    
    for (const post of posts.docs) {
      sitemap += `  <url>\n`
      sitemap += `    <loc>${config.siteUrl}/blog/${post.slug}</loc>\n`
      sitemap += `    <lastmod>${post.updatedAt || post.publishedAt || now}</lastmod>\n`
      sitemap += `    <changefreq>monthly</changefreq>\n`
      sitemap += `    <priority>${priorities.posts || 0.8}</priority>\n`
      sitemap += `  </url>\n`
    }
  } catch (error) {
    console.error('Error adding posts to sitemap:', error)
  }
  
  // Published pages
  try {
    const pages = await payload.find({
      collection: 'pages',
      where: {
        status: {
          equals: 'published',
        },
      },
      limit: 100,
      depth: 0,
    })
    
    for (const page of pages.docs) {
      sitemap += `  <url>\n`
      sitemap += `    <loc>${config.siteUrl}/${page.slug}</loc>\n`
      sitemap += `    <lastmod>${page.updatedAt || now}</lastmod>\n`
      sitemap += `    <changefreq>monthly</changefreq>\n`
      sitemap += `    <priority>${priorities.pages || 0.6}</priority>\n`
      sitemap += `  </url>\n`
    }
  } catch (error) {
    console.error('Error adding pages to sitemap:', error)
  }
  
  // Categories
  try {
    const categories = await payload.find({
      collection: 'categories',
      limit: 100,
      depth: 0,
    })
    
    for (const category of categories.docs) {
      sitemap += `  <url>\n`
      sitemap += `    <loc>${config.siteUrl}/category/${category.slug}</loc>\n`
      sitemap += `    <lastmod>${now}</lastmod>\n`
      sitemap += `    <changefreq>weekly</changefreq>\n`
      sitemap += `    <priority>${priorities.categories || 0.4}</priority>\n`
      sitemap += `  </url>\n`
    }
  } catch (error) {
    console.error('Error adding categories to sitemap:', error)
  }
  
  // Tags
  try {
    const tags = await payload.find({
      collection: 'tags',
      limit: 100,
      depth: 0,
    })
    
    for (const tag of tags.docs) {
      sitemap += `  <url>\n`
      sitemap += `    <loc>${config.siteUrl}/tag/${tag.slug}</loc>\n`
      sitemap += `    <lastmod>${now}</lastmod>\n`
      sitemap += `    <changefreq>weekly</changefreq>\n`
      sitemap += `    <priority>${priorities.tags || 0.3}</priority>\n`
      sitemap += `  </url>\n`
    }
  } catch (error) {
    console.error('Error adding tags to sitemap:', error)
  }
  
  sitemap += `</urlset>`
  
  return sitemap
}

// Generate RSS feed
export async function generateRSS(payload: Payload): Promise<string> {
  const config = await getSiteConfig(payload)
  const now = new Date().toISOString()
  
  let rss = `<?xml version="1.0" encoding="UTF-8"?>\n`
  rss += `<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:atom="http://www.w3.org/2005/Atom">\n`
  rss += `  <channel>\n`
  rss += `    <title>${escapeXml(config.siteName)}</title>\n`
  rss += `    <link>${config.siteUrl}</link>\n`
  rss += `    <description>${escapeXml(config.siteDescription)}</description>\n`
  rss += `    <language>en</language>\n`
  rss += `    <lastBuildDate>${formatRssDate(now)}</lastBuildDate>\n`
  rss += `    <atom:link href="${config.siteUrl}/rss.xml" rel="self" type="application/rss+xml" />\n`
  
  // Get author info
  let authorEmail = ''
  let authorName = ''
  try {
    const siteSettings = await payload.findGlobal({ slug: 'site-settings' })
    authorEmail = siteSettings.author?.email || ''
    authorName = siteSettings.author?.name || ''
  } catch {
    // Ignore
  }
  
  // Get latest posts
  try {
    const posts = await payload.find({
      collection: 'posts',
      where: {
        workflow: {
          equals: 'published',
        },
      },
      sort: '-publishedAt',
      limit: 20,
      depth: 2,
    })
    
    for (const post of posts.docs) {
      rss += `    <item>\n`
      rss += `      <title>${escapeXml(post.title)}</title>\n`
      rss += `      <link>${config.siteUrl}/blog/${post.slug}</link>\n`
      rss += `      <guid isPermaLink="true">${config.siteUrl}/blog/${post.slug}</guid>\n`
      rss += `      <pubDate>${formatRssDate(post.publishedAt || now)}</pubDate>\n`
      
      const authorNameVal = (post.author as any)?.name || authorName
      if (authorNameVal) {
        const authorEmailVal = (post.author as any)?.email || authorEmail
        rss += `      <author>${escapeXml(authorEmailVal)} (${escapeXml(authorNameVal)})</author>\n`
      }
      
      if (post.categories?.length) {
        for (const category of post.categories) {
          rss += `      <category>${escapeXml((category as any).name)}</category>\n`
        }
      }
      
      if (post.excerpt) {
        rss += `      <description>${escapeXml(post.excerpt)}</description>\n`
      }
      
      // Media enclosure for featured image
      const featuredImageUrl = (post.featuredImage as any)?.url
      if (featuredImageUrl) {
        const imageUrl = featuredImageUrl.startsWith('http')
          ? featuredImageUrl
          : `${config.siteUrl}${featuredImageUrl}`
        rss += `      <enclosure url="${escapeXml(imageUrl)}" type="image/webp" />\n`
      }
      
      // Content (can include full HTML)
      if (post.content) {
        const contentHtml = convertLexicalToHtml(post.content)
        rss += `      <content:encoded><![CDATA[${contentHtml}]]></content:encoded>\n`
      }
      
      rss += `    </item>\n`
    }
  } catch (error) {
    console.error('Error generating RSS items:', error)
  }
  
  rss += `  </channel>\n`
  rss += `</rss>`
  
  return rss
}

// Generate JSON-LD structured data for organization
export async function generateOrganizationStructuredData(payload: Payload): Promise<any> {
  const config = await getSiteConfig(payload)
  
  let logo: string | undefined
  let sameAs: string[] = []
  
  try {
    const seoSettings = await payload.findGlobal({ slug: 'seo-settings' })
    logo = (seoSettings.jsonLd?.organization?.logo as any)?.url
    sameAs = (seoSettings.jsonLd?.organization?.sameAs as any[])?.map((s: any) => s.url) || []
  } catch {
    // Use defaults
  }
  
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: config.siteName,
    url: config.siteUrl,
    description: config.siteDescription,
    logo: logo || `${config.siteUrl}/logo.png`,
    sameAs: sameAs.length ? sameAs : undefined,
  }
}

// Helper functions
function escapeXml(str: string): string {
  if (!str) return ''
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function formatRssDate(date: string | Date): string {
  const d = new Date(date)
  return d.toUTCString()
}

// Convert Lexical JSON to HTML (simplified)
function convertLexicalToHtml(content: any): string {
  if (!content || !content.root) return ''
  
  // This is a simplified version - for production, use @payloadcms/richtext-lexical
  const nodes = content.root.children || []
  let html = ''
  
  for (const node of nodes) {
    switch (node.type) {
      case 'paragraph':
        html += `<p>${node.children?.map((c: any) => c.text || '').join('')}</p>\n`
        break
      case 'heading':
        html += `<h${node.tag}>${node.children?.map((c: any) => c.text || '').join('')}</h${node.tag}>\n`
        break
      case 'list':
        const tag = node.listType === 'number' ? 'ol' : 'ul'
        html += `<${tag}>\n`
        for (const item of node.children || []) {
          html += `  <li>${item.children?.map((c: any) => c.text || '').join('')}</li>\n`
        }
        html += `</${tag}>\n`
        break
      case 'quote':
        html += `<blockquote>${node.children?.map((c: any) => c.text || '').join('')}</blockquote>\n`
        break
      case 'code':
        html += `<pre><code>${escapeXml(node.children?.map((c: any) => c.text || '').join('') || '')}</code></pre>\n`
        break
    }
  }
  
  return html
}

// Generate OG image URL
export function generateOgImageUrl(baseUrl: string, title: string): string {
  const encodedTitle = encodeURIComponent(title)
  return `${baseUrl}/api/og?title=${encodedTitle}`
}

// Generate breadcrumbs structured data
export function generateBreadcrumbsStructuredData(
  items: Array<{ name: string; url: string }>
): any {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }
}
