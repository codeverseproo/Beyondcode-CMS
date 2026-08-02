export interface StorageConfig {
  provider: 'local' | 's3' | 'r2'
  // Common settings
  publicUrl: string
  // Provider-specific configs
  local?: {
    basePath: string
  }
  s3?: {
    endpoint?: string
    region: string
    bucket: string
    accessKeyId: string
    secretAccessKey: string
  }
  r2?: {
    accountId: string
    accessKeyId: string
    secretAccessKey: string
    bucket: string
  }
}

export interface UploadOptions {
  contentType: string
  size: number
  metadata?: Record<string, string>
}

export interface StorageProvider {
  upload(key: string, data: Buffer, options: UploadOptions): Promise<{ url: string; key: string }>
  delete(key: string): Promise<boolean>
  getSignedUrl(key: string, expiresIn?: number): Promise<string>
  getPublicUrl(key: string): string
  exists(key: string): Promise<boolean>
}

export interface ImageTransformOptions {
  width?: number
  height?: number
  quality?: number
  format?: 'webp' | 'avif' | 'jpeg' | 'png'
  fit?: 'cover' | 'contain' | 'fill' | 'inside' | 'outside'
}
