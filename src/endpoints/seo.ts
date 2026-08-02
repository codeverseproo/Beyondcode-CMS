import { PayloadRequest, Payload } from 'payload'
import { generateRobotsTxt, generateSitemap, generateRSS } from '../lib/seo'

// Generate robots.txt
export async function robotsTxt(req: PayloadRequest): Promise<Response> {
  try {
    const robotsContent = await generateRobotsTxt(req.payload)
    
    return new Response(robotsContent, {
      headers: {
        'Content-Type': 'text/plain',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error('Error generating robots.txt:', error)
    return new Response('User-agent: *\nDisallow: /', {
      headers: { 'Content-Type': 'text/plain' },
      status: 500,
    })
  }
}

// Generate sitemap.xml
export async function sitemap(req: PayloadRequest): Promise<Response> {
  try {
    const sitemapXml = await generateSitemap(req.payload)
    
    return new Response(sitemapXml, {
      headers: {
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error('Error generating sitemap:', error)
    return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>', {
      headers: { 'Content-Type': 'application/xml' },
      status: 500,
    })
  }
}

// Generate RSS feed
export async function rss(req: PayloadRequest): Promise<Response> {
  try {
    const rssXml = await generateRSS(req.payload)
    
    return new Response(rssXml, {
      headers: {
        'Content-Type': 'application/rss+xml',
        'Cache-Control': 'public, max-age=1800',
      },
    })
  } catch (error) {
    console.error('Error generating RSS:', error)
    return new Response('<?xml version="1.0"?><rss version="2.0"><channel><title>Error</title></channel></rss>', {
      headers: { 'Content-Type': 'application/rss+xml' },
      status: 500,
    })
  }
}

// Get structured data (JSON-LD) for a post
export async function structuredData(req: PayloadRequest): Promise<Response> {
  try {
    const { slug } = req.routeParams || {}
    
    if (!slug) {
      return new Response(JSON.stringify({ error: 'Slug is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const post = await req.payload.find({
      collection: 'posts',
      where: {
        slug: {
          equals: slug,
        },
        workflow: {
          equals: 'published',
        },
      },
      depth: 2,
    })

    if (!post.docs.length) {
      return new Response(JSON.stringify({ error: 'Post not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const postData = post.docs[0]
    const siteSettings = await req.payload.findGlobal({
      slug: 'site-settings',
    })

    // Generate Article structured data
    const structuredData = {
      '@context': 'https://schema.org',
      '@type': 'BlogPosting',
      headline: postData.title,
      description: postData.excerpt || postData.meta?.description,
      url: `${siteSettings.siteUrl}/blog/${postData.slug}`,
      datePublished: postData.publishedAt,
      dateModified: postData.updatedAt,
      author: {
        '@type': 'Person',
        name: (postData.author as any)?.name || siteSettings.author?.name,
        url: siteSettings.siteUrl,
      },
      publisher: {
        '@type': 'Organization',
        name: siteSettings.siteName,
        logo: {
          '@type': 'ImageObject',
          url: (siteSettings.logo as any)?.url || `${siteSettings.siteUrl}/logo.png`,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': `${siteSettings.siteUrl}/blog/${postData.slug}`,
      },
      image: (postData.featuredImage as any)?.url || (postData.meta?.image as any)?.url,
      keywords: postData.meta?.keywords?.map((k: any) => k.keyword).join(', '),
    }

    return new Response(JSON.stringify(structuredData, null, 2), {
      headers: {
        'Content-Type': 'application/ld+json',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error('Error generating structured data:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}

// Get meta tags data
export async function metaTags(req: PayloadRequest): Promise<Response> {
  try {
    const { slug } = req.routeParams || {}
    const { type = 'post' } = req.query || {}

    if (!slug) {
      return new Response(JSON.stringify({ error: 'Slug is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    let contentData: any
    const siteSettings = await req.payload.findGlobal({
      slug: 'site-settings',
    })
    const seoSettings = await req.payload.findGlobal({
      slug: 'seo-settings',
    })

    if (type === 'post') {
      const post = await req.payload.find({
        collection: 'posts',
        where: {
          slug: { equals: slug },
          workflow: { equals: 'published' },
        },
        depth: 2,
      })
      contentData = post.docs[0]
    } else if (type === 'page') {
      const page = await req.payload.find({
        collection: 'pages',
        where: {
          slug: { equals: slug },
          status: { equals: 'published' },
        },
        depth: 1,
      })
      contentData = page.docs[0]
    }

    if (!contentData) {
      return new Response(JSON.stringify({ error: 'Content not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      })
    }

    const metaTags = {
      // Basic
      title: contentData.meta?.title || `${contentData.title} | ${siteSettings.siteName}`,
      description: contentData.meta?.description || contentData.excerpt || siteSettings.siteDescription,
      
      // Canonical
      canonical: contentData.meta?.canonicalUrl || `${siteSettings.siteUrl}/${type === 'post' ? 'blog/' : ''}${contentData.slug}`,
      
      // Open Graph
      'og:title': contentData.meta?.title || contentData.title,
      'og:description': contentData.meta?.description || contentData.excerpt || siteSettings.siteDescription,
      'og:url': `${siteSettings.siteUrl}/${type === 'post' ? 'blog/' : ''}${contentData.slug}`,
      'og:type': type === 'post' ? 'article' : 'website',
      'og:site_name': siteSettings.siteName,
      'og:locale': (seoSettings.general as any)?.locale || 'en_US',
      'og:image': (contentData.meta?.image as any)?.url || (contentData.featuredImage as any)?.url || (seoSettings.openGraph?.defaultImage as any)?.url,
      'og:image:width': '1200',
      'og:image:height': '630',
      
      // Twitter
      'twitter:card': seoSettings.openGraph?.twitter?.card || 'summary_large_image',
      'twitter:site': seoSettings.openGraph?.twitter?.site,
      'twitter:creator': seoSettings.openGraph?.twitter?.creator,
      'twitter:title': contentData.meta?.title || contentData.title,
      'twitter:description': contentData.meta?.description || contentData.excerpt || siteSettings.siteDescription,
      'twitter:image': (contentData.meta?.image as any)?.url || (contentData.featuredImage as any)?.url || (seoSettings.openGraph?.defaultImage as any)?.url,
      
      // Article specific
      'article:published_time': type === 'post' ? contentData.publishedAt : undefined,
      'article:modified_time': contentData.updatedAt,
      'article:author': contentData.author?.name || siteSettings.author?.name,
      'article:section': contentData.categories?.[0]?.name,
      'article:tag': contentData.tags?.map((t: any) => t.name).join(','),
    }

    // Remove undefined values
    const cleanMetaTags = Object.fromEntries(
      Object.entries(metaTags).filter(([_, v]) => v !== undefined)
    )

    return new Response(JSON.stringify(cleanMetaTags, null, 2), {
      headers: {
        'Content-Type': 'application/json',
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error('Error generating meta tags:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    })
  }
}
