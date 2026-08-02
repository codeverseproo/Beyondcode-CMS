import type { Payload, PayloadRequest } from 'payload'

// Workflow states
export type WorkflowState = 
  | 'draft' 
  | 'in-review' 
  | 'approved' 
  | 'scheduled' 
  | 'published' 
  | 'archived'

// State transitions (who can move from where to where)
const workflowTransitions: Record<WorkflowState, WorkflowState[]> = {
  'draft': ['in-review', 'scheduled', 'published', 'archived'],
  'in-review': ['draft', 'approved', 'archived'],
  'approved': ['scheduled', 'published', 'archived'],
  'scheduled': ['draft', 'published', 'archived'],
  'published': ['archived'],
  'archived': ['draft'],
}

// Check if a workflow transition is valid
export function isValidWorkflowTransition(
  from: WorkflowState,
  to: WorkflowState
): boolean {
  const allowedTransitions = workflowTransitions[from]
  return allowedTransitions?.includes(to) ?? false
}

// Get all valid next states from current state
export function getValidNextStates(current: WorkflowState): WorkflowState[] {
  return workflowTransitions[current] || []
}

// Workflow state metadata
export const workflowStateMetadata: Record<WorkflowState, {
  label: string
  color: string
  description: string
}> = {
  'draft': {
    label: 'Draft',
    color: '#94a3b8',
    description: 'Work in progress',
  },
  'in-review': {
    label: 'In Review',
    color: '#f59e0b',
    description: 'Ready for review',
  },
  'approved': {
    label: 'Approved',
    color: '#10b981',
    description: 'Approved and ready to publish',
  },
  'scheduled': {
    label: 'Scheduled',
    color: '#8b5cf6',
    description: 'Scheduled for future publish',
  },
  'published': {
    label: 'Published',
    color: '#22c55e',
    description: 'Live and visible',
  },
  'archived': {
    label: 'Archived',
    color: '#6b7280',
    description: 'No longer visible',
  },
}

// Scheduled publishing service
export async function processScheduledPosts(payload: Payload): Promise<void> {
  const now = new Date().toISOString()
  
  try {
    // Find all scheduled posts where scheduledAt <= now
    const scheduledPosts = await payload.find({
      collection: 'posts',
      where: {
        and: [
          {
            workflow: {
              equals: 'scheduled',
            },
          },
          {
            scheduledAt: {
              less_than_equal: now,
            },
          },
        ],
      },
      depth: 0,
    })

    // Publish each scheduled post
    for (const post of scheduledPosts.docs) {
      await payload.update({
        collection: 'posts',
        id: post.id,
        data: {
          workflow: 'published',
          status: 'published',
          publishedAt: now,
        },
      })

      console.log(`Published scheduled post: ${post.title} (${post.id})`)
    }
  } catch (error) {
    console.error('Error processing scheduled posts:', error)
  }
}

// Archive old posts automatically (based on config)
export async function archiveOldPosts(
  payload: Payload,
  daysOld: number = 365
): Promise<void> {
  const cutoffDate = new Date()
  cutoffDate.setDate(cutoffDate.getDate() - daysOld)
  
  try {
    const oldPosts = await payload.find({
      collection: 'posts',
      where: {
        and: [
          {
            workflow: {
              equals: 'published',
            },
          },
          {
            publishedAt: {
              less_than: cutoffDate.toISOString(),
            },
          },
        ],
      },
      depth: 0,
    })

    for (const post of oldPosts.docs) {
      await payload.update({
        collection: 'posts',
        id: post.id,
        data: {
          workflow: 'archived',
          status: 'archived',
        },
      })

      console.log(`Archived old post: ${post.title} (${post.id})`)
    }
  } catch (error) {
    console.error('Error archiving old posts:', error)
  }
}

// Preview token generation
export function generatePreviewToken(postId: string): string {
  const timestamp = Date.now()
  const random = Math.random().toString(36).substring(2, 15)
  return Buffer.from(`${postId}:${timestamp}:${random}`).toString('base64')
}

// Validate preview token
export function validatePreviewToken(
  token: string,
  postId: string,
  maxAgeHours: number = 24
): boolean {
  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8')
    const [tokenPostId, timestamp] = decoded.split(':')
    
    if (tokenPostId !== postId) {
      return false
    }

    const tokenTime = parseInt(timestamp, 10)
    const maxAgeMs = maxAgeHours * 60 * 60 * 1000
    
    return Date.now() - tokenTime < maxAgeMs
  } catch {
    return false
  }
}

// Workflow action logging
export interface WorkflowAction {
  timestamp: string
  action: string
  fromState: WorkflowState
  toState: WorkflowState
  userId: string
  userEmail: string
  reason?: string
}

export async function logWorkflowAction(
  payload: Payload,
  postId: string,
  action: Omit<WorkflowAction, 'timestamp'>
): Promise<void> {
  try {
    // Get current post to access existing versions
    const post = await payload.findByID({
      collection: 'posts',
      id: postId,
    })
    
    const existingVersions = (post.versionHistory as any)?.versions || []
    
    await payload.update({
      collection: 'posts',
      id: postId,
      data: {
        versionHistory: {
          versions: [
            ...existingVersions,
            {
              timestamp: new Date().toISOString(),
              ...action,
            },
          ],
        },
      } as any,
    })
  } catch (error) {
    console.error('Error logging workflow action:', error)
  }
}

// Calculate reading time
export function calculateReadingTime(content: string, wordsPerMinute: number = 200): number {
  const text = content.replace(/<[^>]*>/g, '') // Remove HTML tags
  const wordCount = text.split(/\s+/).filter(word => word.length > 0).length
  return Math.max(1, Math.ceil(wordCount / wordsPerMinute))
}

// Auto-generate excerpt from content
export function generateExcerpt(content: string, maxLength: number = 160): string {
  const text = content.replace(/<[^>]*>/g, '') // Remove HTML tags
  const cleanText = text.replace(/\s+/g, ' ').trim()
  
  if (cleanText.length <= maxLength) {
    return cleanText
  }
  
  const truncated = cleanText.substring(0, maxLength)
  const lastSpace = truncated.lastIndexOf(' ')
  
  return truncated.substring(0, lastSpace) + '...'
}

// Get post status label
export function getPostStatusLabel(workflow: WorkflowState): string {
  return workflowStateMetadata[workflow]?.label || workflow
}

// Get post status color
export function getPostStatusColor(workflow: WorkflowState): string {
  return workflowStateMetadata[workflow]?.color || '#94a3b8'
}
