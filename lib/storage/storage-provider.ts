/**
 * Storage Provider Abstraction
 * Supports UploadThing or Public Folder uploads
 */

export interface UploadedFile {
  id: string
  name: string
  url: string
  size: number
  type: string
  uploadedAt: Date
}

export interface UploadOptions {
  maxSize?: number // in bytes
  allowedTypes?: string[]
  folder?: string
}

export interface StorageProvider {
  upload(file: File, options?: UploadOptions): Promise<UploadedFile>
  delete(fileId: string): Promise<boolean>
  getUrl(fileId: string): string
  validateFile(file: File, options?: UploadOptions): Promise<boolean>
}

/**
 * Public Folder Storage Provider
 */
export class PublicStorageProvider implements StorageProvider {
  private baseUrl: string

  constructor(baseUrl: string = '/uploads') {
    this.baseUrl = baseUrl
  }

  async upload(
    file: File,
    options?: UploadOptions
  ): Promise<UploadedFile> {
    // Validate file
    await this.validateFile(file, options)

    const formData = new FormData()
    formData.append('file', file)
    if (options?.folder) {
      formData.append('folder', options.folder)
    }

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      throw new Error('Upload failed')
    }

    const data = await response.json()

    return {
      id: data.id,
      name: file.name,
      url: data.url,
      size: file.size,
      type: file.type,
      uploadedAt: new Date(),
    }
  }

  async delete(fileId: string): Promise<boolean> {
    const response = await fetch(`/api/upload/${fileId}`, {
      method: 'DELETE',
    })

    return response.ok
  }

  getUrl(fileId: string): string {
    return `${this.baseUrl}/${fileId}`
  }

  async validateFile(
    file: File,
    options?: UploadOptions
  ): Promise<boolean> {
    // Check file size
    if (options?.maxSize && file.size > options.maxSize) {
      throw new Error(
        `File size exceeds maximum of ${options.maxSize / 1024 / 1024}MB`
      )
    }

    // Check file type
    if (options?.allowedTypes && options.allowedTypes.length > 0) {
      const fileExtension = file.name.split('.').pop()?.toLowerCase()
      const mimeType = file.type

      const isAllowed = options.allowedTypes.some(
        (type) =>
          type === mimeType ||
          type === `.${fileExtension}` ||
          (type.endsWith('/*') &&
            mimeType.startsWith(type.replace('/*', '')))
      )

      if (!isAllowed) {
        throw new Error(
          `File type not allowed. Allowed types: ${options.allowedTypes.join(', ')}`
        )
      }
    }

    return true
  }
}

/**
 * UploadThing Storage Provider (placeholder for future implementation)
 */
export class UploadThingProvider implements StorageProvider {
  private apiKey: string

  constructor(apiKey: string) {
    this.apiKey = apiKey
  }

  async upload(
    file: File,
    options?: UploadOptions
  ): Promise<UploadedFile> {
    // TODO: Implement UploadThing integration
    throw new Error('UploadThing provider not yet implemented')
  }

  async delete(fileId: string): Promise<boolean> {
    // TODO: Implement UploadThing delete
    throw new Error('UploadThing provider not yet implemented')
  }

  getUrl(fileId: string): string {
    // TODO: Implement UploadThing URL generation
    return ''
  }

  async validateFile(
    file: File,
    options?: UploadOptions
  ): Promise<boolean> {
    // Use same validation as public provider
    const publicProvider = new PublicStorageProvider()
    return publicProvider.validateFile(file, options)
  }
}

/**
 * Storage Factory
 */
export class StorageFactory {
  private static instance: StorageProvider

  static getProvider(): StorageProvider {
    if (!this.instance) {
      const providerType = process.env.STORAGE_PROVIDER || 'public'

      switch (providerType) {
        case 'uploadthing':
          this.instance = new UploadThingProvider(
            process.env.UPLOADTHING_SECRET || ''
          )
          break
        case 'public':
        default:
          this.instance = new PublicStorageProvider()
          break
      }
    }

    return this.instance
  }

  static setProvider(provider: StorageProvider) {
    this.instance = provider
  }
}

/**
 * Allowed file types for design uploads
 */
export const DESIGN_FILE_TYPES = [
  '.ai',
  '.psd',
  '.eps',
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.svg',
  '.zip',
  'image/*',
  'application/pdf',
  'application/zip',
]

/**
 * Maximum file size (50MB)
 */
export const MAX_FILE_SIZE = 50 * 1024 * 1024

/**
 * Get storage provider instance
 */
export function getStorageProvider(): StorageProvider {
  return StorageFactory.getProvider()
}
