import fs from 'fs/promises'
import path from 'path'
import type { StorageConfig, StorageProvider, UploadOptions } from './types'

export class LocalProvider implements StorageProvider {
  private basePath: string
  private publicUrl: string

  constructor(config: StorageConfig) {
    this.basePath = config.local?.basePath || './media'
    this.publicUrl = config.publicUrl || '/media'
  }

  private resolvePath(key: string): string {
    return path.join(this.basePath, key)
  }

  async upload(key: string, data: Buffer, options: UploadOptions): Promise<{ url: string; key: string }> {
    const filePath = this.resolvePath(key)
    const dir = path.dirname(filePath)

    // Ensure directory exists
    await fs.mkdir(dir, { recursive: true })

    // Write file
    await fs.writeFile(filePath, data)

    return {
      url: this.getPublicUrl(key),
      key,
    }
  }

  async delete(key: string): Promise<boolean> {
    try {
      const filePath = this.resolvePath(key)
      await fs.unlink(filePath)
      return true
    } catch {
      return false
    }
  }

  async getSignedUrl(key: string): Promise<string> {
    // Local files don't need signed URLs
    return this.getPublicUrl(key)
  }

  getPublicUrl(key: string): string {
    return `${this.publicUrl}/${key}`
  }

  async exists(key: string): Promise<boolean> {
    try {
      const filePath = this.resolvePath(key)
      await fs.access(filePath)
      return true
    } catch {
      return false
    }
  }
}
