export interface SearchConfig {
  provider: 'postgres' | 'meilisearch'
  // Postgres config (if using postgres provider)
  postgres?: {
    useFullText: boolean
    language: string
  }
  // Meilisearch config
  meilisearch?: {
    host: string
    apiKey: string
    indexName: string
  }
}

export interface SearchDocument {
  id: string
  type: 'post' | 'page'
  title: string
  slug: string
  content: string
  excerpt?: string
  publishedAt?: string
  categories?: string[]
  tags?: string[]
}

export interface SearchResult {
  id: string
  type: 'post' | 'page'
  title: string
  slug: string
  excerpt: string
  publishedAt?: string
  score: number
}

export interface SearchProvider {
  index(documents: SearchDocument[]): Promise<void>
  search(query: string, options?: SearchOptions): Promise<SearchResult[]>
  delete(id: string): Promise<void>
  clear(): Promise<void>
}

export interface SearchOptions {
  limit?: number
  offset?: number
  filter?: string
  sort?: string[]
}
