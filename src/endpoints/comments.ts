import type { PayloadHandler } from 'payload'
import type { Comment } from '../payload-types'
import { rateLimit } from '../middleware/security'
import DOMPurify from 'dompurify'

/**
 * POST /api/comments/submit
 * Submit a new comment (requires post ID)
 */
export const submit: PayloadHandler = async (req) => {
  const { payload } = req
  
  // Apply rate limiting: 10 requests per minute for comments
  const limitResult = await rateLimit(req, { maxRequests: 10, windowMs: 60000 })
  if (!limitResult.allowed) {
    return Response.json(
      { 
        success: false, 
        error: 'Rate limit exceeded. Please try again later.',
        retryAfter: limitResult.retryAfter
      },
      { 
        status: 429,
        headers: {
          'Retry-After': String(limitResult.retryAfter || 60)
        }
      }
    )
  }
  
  try {
    const body = await req.json?.() || {}
    const { 
      postId, 
      author, 
      email, 
      content, 
      website = '',
      parentId = null 
    } = body
    
    // Validation
    if (!postId || !author || !email || !content) {
      return Response.json(
        { 
          success: false, 
          error: 'Missing required fields: postId, author, email, content' 
        },
        { status: 400 }
      )
    }
    
    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return Response.json(
        { success: false, error: 'Invalid email address' },
        { status: 400 }
      )
    }
    
    // Check if post exists
    const post = await payload.findByID({
      collection: 'posts',
      id: postId,
    }).catch(() => null)
    
    if (!post) {
      return Response.json(
        { success: false, error: 'Post not found' },
        { status: 404 }
      )
    }
    
    // Basic spam detection
    const spamKeywords = ['viagra', 'casino', 'lottery', 'winner', 'click here', 'buy now']
    const isSpam = spamKeywords.some(keyword => 
      content.toLowerCase().includes(keyword.toLowerCase())
    )
    
    // Sanitize content to prevent XSS attacks
    const sanitizedContent = DOMPurify.sanitize(content, {
      ALLOWED_TAGS: ['a', 'b', 'i', 'em', 'strong', 'code', 'blockquote', 'pre', 'p', 'br'],
      ALLOWED_ATTR: ['href', 'target', 'rel'],
    })
    
    // Create comment
    const comment = await payload.create({
      collection: 'comments',
      data: {
        post: postId,
        author,
        email: email.toLowerCase(),
        website: website || undefined,
        content: sanitizedContent,
        status: isSpam ? 'spam' : 'pending',
        parent: parentId || undefined,
      },
    })
    
    return Response.json(
      { 
        success: true, 
        message: isSpam 
          ? 'Comment marked for review' 
          : 'Comment submitted and awaiting approval',
        comment: {
          id: comment.id,
          status: comment.status,
          author: comment.author,
          createdAt: comment.createdAt,
        }
      },
      { status: 201 }
    )
    
  } catch (error) {
    console.error('Comment submission error:', error)
    return Response.json(
      { success: false, error: 'Failed to submit comment' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/comments/:postId
 * Get approved comments for a post
 */
export const getByPost: PayloadHandler = async (req) => {
  const { payload } = req
  const postId = req.routeParams?.postId
  
  if (!postId) {
    return Response.json(
      { success: false, error: 'Post ID is required' },
      { status: 400 }
    )
  }
  
  try {
    const comments = await payload.find({
      collection: 'comments',
      where: {
        post: {
          equals: postId,
        },
        status: {
          equals: 'approved',
        },
      },
      sort: '-createdAt',
      limit: 100,
    })
    
    // Build comment tree
    const commentTree = buildCommentTree(comments.docs)
    
    return Response.json(
      { 
        success: true, 
        comments: commentTree,
        total: comments.totalDocs 
      },
      { status: 200 }
    )
    
  } catch (error) {
    console.error('Comment fetch error:', error)
    return Response.json(
      { success: false, error: 'Failed to fetch comments' },
      { status: 500 }
    )
  }
}

/**
 * Build a nested comment tree from flat list
 */
function buildCommentTree(comments: any[]): any[] {
  const map = new Map()
  const roots: any[] = []
  
  // First pass: create map of all comments
  comments.forEach(comment => {
    map.set(comment.id, {
      ...comment,
      replies: [],
    })
  })
  
  // Second pass: build tree
  comments.forEach(comment => {
    const node = map.get(comment.id)
    if (comment.parent && map.has(comment.parent)) {
      const parent = map.get(comment.parent)
      parent.replies.push(node)
    } else {
      roots.push(node)
    }
  })
  
  return roots
}
