import {
  S3Client,
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import type { StorageConfig, StorageProvider, UploadOptions, ImageTransformOptions } from './types'

export class S3Provider implements StorageProvider {
  private client: S3Client
  private bucket: string
  private publicUrl: string

  constructor(config: StorageConfig) {
    if (!config.s3) {
      throw new Error('S3 configuration is required')
    }

    this.client = new S3Client({
      region: config.s3.region,
      endpoint: config.s3.endpoint,
      credentials: {
        accessKeyId: config.s3.accessKeyId,
        secretAccessKey: config.s3.secretAccessKey,
      },
    })

    this.bucket = config.s3.bucket
    this.publicUrl = config.publicUrl
  }

  async upload(key: string, data: Buffer, options: UploadOptions): Promise<{ url: string; key: string }> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: data,
      ContentType: options.contentType,
      Metadata: options.metadata,
    })

    await this.client.send(command)

    return {
      url: this.getPublicUrl(key),
      key,
    }
  }

  async delete(key: string): Promise<boolean> {
    try {
      const command = new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })

      await this.client.send(command)
      return true
    } catch {
      return false
    }
  }

  async getSignedUrl(key: string, expiresIn: number = 3600): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    })

    return getSignedUrl(this.client, command, { expiresIn })
  }

  getPublicUrl(key: string): string {
    return `${this.publicUrl}/${key}`
  }

  async exists(key: string): Promise<boolean> {
    try {
      const command = new HeadObjectCommand({
        Bucket: this.bucket,
        Key: key,
      })

      await this.client.send(command)
      return true
    } catch {
      return false
    }
  }
}
