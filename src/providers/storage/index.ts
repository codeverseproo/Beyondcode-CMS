import { LocalProvider } from './local'
import { S3Provider } from './s3'
import { R2Provider } from './r2'
import type { StorageConfig, StorageProvider, UploadOptions } from './types'

// Re-export types
export * from './types'

// Global provider instance
let storageProvider: StorageProvider | null = null

export function initializeStorageProvider(config: StorageConfig): StorageProvider {
  switch (config.provider) {
    case 'local':
      storageProvider = new LocalProvider(config)
      break
    case 's3':
      storageProvider = new S3Provider(config)
      break
    case 'r2':
      storageProvider = new R2Provider(config)
      break
    default:
      throw new Error(`Unknown storage provider: ${config.provider}`)
  }

  return storageProvider
}

export function getStorageProvider(): StorageProvider {
  if (!storageProvider) {
    throw new Error('Storage provider not initialized. Call initializeStorageProvider first.')
  }
  return storageProvider
}

export async function uploadFile(key: string, data: Buffer, options: UploadOptions): Promise<{ url: string; key: string }> {
  const provider = getStorageProvider()
  return provider.upload(key, data, options)
}

export async function deleteFile(key: string): Promise<boolean> {
  const provider = getStorageProvider()
  return provider.delete(key)
}

export function getPublicUrl(key: string): string {
  const provider = getStorageProvider()
  return provider.getPublicUrl(key)
}

export async function fileExists(key: string): Promise<boolean> {
  const provider = getStorageProvider()
  return provider.exists(key)
}

// Helper to create storage config from Payload global settings
export function createStorageConfig(settings: any): StorageConfig {
  const provider = settings.provider || 'local'
  const publicUrl = settings.publicUrl || '/media'

  const config: StorageConfig = {
    provider,
    publicUrl,
  }

  switch (provider) {
    case 'local':
      config.local = {
        basePath: settings.localPath || './media',
      }
      break
    case 's3':
      config.s3 = {
        endpoint: settings.s3Endpoint || undefined,
        region: settings.s3Region || 'us-east-1',
        bucket: settings.s3Bucket || '',
        accessKeyId: settings.s3AccessKey || '',
        secretAccessKey: settings.s3SecretKey || '',
      }
      break
    case 'r2':
      config.r2 = {
        accountId: settings.r2AccountId || '',
        accessKeyId: settings.r2AccessKey || '',
        secretAccessKey: settings.r2SecretKey || '',
        bucket: settings.r2Bucket || '',
      }
      break
  }

  return config
}
