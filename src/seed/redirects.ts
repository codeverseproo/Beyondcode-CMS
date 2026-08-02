import payload from 'payload'

import type { Redirect } from '../payload-types'

// Default redirects that should exist in the system
const defaultRedirects: Omit<Redirect, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    from: '/articles/*',
    to: '/blogs/$1',
    type: '301',
    status: 'active',
    priority: 100,
    isPattern: true,
    description: 'Legacy articles URL → new blogs URL',
  },
  {
    from: '/article/*',
    to: '/blogs/$1',
    type: '301',
    status: 'active',
    priority: 100,
    isPattern: true,
    description: 'Legacy article URL → new blogs URL',
  },
  {
    from: '/category/*',
    to: '/categories/$1',
    type: '301',
    status: 'active',
    priority: 100,
    isPattern: true,
    description: 'Legacy category URL → new categories URL',
  },
  {
    from: '/tag/*',
    to: '/tags/$1',
    type: '301',
    status: 'active',
    priority: 100,
    isPattern: true,
    description: 'Legacy tag URL → new tags URL',
  },
  {
    from: '/blogs',
    to: '/blogs/all',
    type: '301',
    status: 'active',
    priority: 200,
    isPattern: false,
    description: 'Blog index → All blogs page',
  },
  {
    from: '/author',
    to: '/authors/hiteshsingh-solanki',
    type: '301',
    status: 'active',
    priority: 200,
    isPattern: false,
    description: 'Single author redirect',
  },
  {
    from: '/authors',
    to: '/authors/hiteshsingh-solanki',
    type: '301',
    status: 'active',
    priority: 200,
    isPattern: false,
    description: 'Authors index → Single author',
  },
];

export async function seedRedirects() {
  console.log('🔄 Creating default redirects...')
  
  for (const redirectData of defaultRedirects) {
    try {
      // Check if redirect already exists
      const existing = await payload.find({
        collection: 'redirects',
        where: {
          from: { equals: redirectData.from },
        },
      });
      
      if (existing.docs.length > 0) {
        console.log(`  ✓ Redirect exists: ${redirectData.from}`);
        continue;
      }
      
      // Create redirect
      await payload.create({
        collection: 'redirects',
        data: redirectData,
      });
      
      console.log(`  ✓ Created redirect: ${redirectData.from} → ${redirectData.to}`);
    } catch (error) {
      console.error(`  ✗ Failed to create redirect ${redirectData.from}:`, error);
    }
  }
  
  console.log('✅ Default redirects complete!\n');
}