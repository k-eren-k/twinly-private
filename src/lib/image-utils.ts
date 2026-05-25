/**
 * Client-side image compression utilities using Canvas API
 * Targets: 4KB output for 128x128 avatars with WebP format
 */

export interface CompressOptions {
    maxWidth?: number;      // Default: 256
    maxHeight?: number;     // Default: 256
    quality?: number;       // 0.1 to 1.0, default: 0.5
    targetSizeKB?: number;  // Auto-adjust quality to hit target
    format?: 'webp' | 'jpeg'; // Default: webp
}

export interface CompressResult {
    blob: Blob;
    dataUrl: string;
    sizeKB: number;
    width: number;
    height: number;
    quality: number;
}

/**
 * Load an image file into an HTMLImageElement
 */
function loadImage(file: File): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error('Failed to load image'));
        img.src = URL.createObjectURL(file);
    });
}

/**
 * Calculate new dimensions maintaining aspect ratio
 */
function calculateDimensions(
    originalWidth: number,
    originalHeight: number,
    maxWidth: number,
    maxHeight: number
): { width: number; height: number } {
    let width = originalWidth;
    let height = originalHeight;

    // Scale down if larger than max dimensions
    if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
    }
    if (height > maxHeight) {
        width = (width * maxHeight) / height;
        height = maxHeight;
    }

    return { width: Math.round(width), height: Math.round(height) };
}

/**
 * Compress an image using canvas with specified quality
 */
async function compressWithQuality(
    img: HTMLImageElement,
    width: number,
    height: number,
    quality: number,
    format: 'webp' | 'jpeg'
): Promise<{ blob: Blob; dataUrl: string }> {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to get canvas context');

    // Enable high-quality image smoothing
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // Draw image
    ctx.drawImage(img, 0, 0, width, height);

    const mimeType = format === 'webp' ? 'image/webp' : 'image/jpeg';
    const dataUrl = canvas.toDataURL(mimeType, quality);

    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => {
                if (!blob) {
                    reject(new Error('Failed to create blob'));
                    return;
                }
                resolve({ blob, dataUrl });
            },
            mimeType,
            quality
        );
    });
}

/**
 * Main compression function - compresses image to target size
 * @param file - Input image file
 * @param options - Compression options
 * @returns Compressed image result with blob, dataUrl, and metadata
 */
export async function compressImage(
    file: File,
    options: CompressOptions = {}
): Promise<CompressResult> {
    const {
        maxWidth = 256,
        maxHeight = 256,
        quality: initialQuality = 0.5,
        targetSizeKB,
        format = 'webp'
    } = options;

    // Load image
    const img = await loadImage(file);

    // Calculate dimensions
    const { width, height } = calculateDimensions(
        img.naturalWidth,
        img.naturalHeight,
        maxWidth,
        maxHeight
    );

    let quality = initialQuality;
    let result = await compressWithQuality(img, width, height, quality, format);
    let sizeKB = result.blob.size / 1024;

    // If target size specified, iteratively adjust quality
    if (targetSizeKB && sizeKB > targetSizeKB) {
        // Binary search for optimal quality
        let minQuality = 0.1;
        let maxQuality = quality;
        let iterations = 0;
        const maxIterations = 8;

        while (iterations < maxIterations && Math.abs(sizeKB - targetSizeKB) > 0.5) {
            if (sizeKB > targetSizeKB) {
                maxQuality = quality;
            } else {
                minQuality = quality;
            }

            quality = (minQuality + maxQuality) / 2;
            result = await compressWithQuality(img, width, height, quality, format);
            sizeKB = result.blob.size / 1024;
            iterations++;

            // If we're under target and quality is already low, stop
            if (sizeKB <= targetSizeKB && quality <= 0.3) break;
        }
    }

    // Cleanup
    URL.revokeObjectURL(img.src);

    return {
        blob: result.blob,
        dataUrl: result.dataUrl,
        sizeKB: Math.round(sizeKB * 100) / 100,
        width,
        height,
        quality: Math.round(quality * 100) / 100
    };
}

/**
 * Quick compress for avatar (128x128, target 4KB)
 */
export async function compressAvatar(file: File): Promise<CompressResult> {
    return compressImage(file, {
        maxWidth: 128,
        maxHeight: 128,
        quality: 0.4,
        targetSizeKB: 4,
        format: 'webp'
    });
}

/**
 * Get file size in KB
 */
export function getFileSizeKB(file: File | Blob): number {
    return Math.round((file.size / 1024) * 100) / 100;
}

/**
 * Create a File from a Blob with proper name and type
 */
export function blobToFile(blob: Blob, filename: string): File {
    return new File([blob], filename, { type: blob.type });
}

