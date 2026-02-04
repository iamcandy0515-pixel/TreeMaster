/**
 * Resizes an image to exactly 200x200 pixels using a canvas.
 * It crops the image from the center to maintain aspect ratio.
 */
export async function resizeImageTo200(file: File): Promise<Blob> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.src = URL.createObjectURL(file);
        
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            if (!ctx) {
                reject(new Error('Failed to get canvas context'));
                return;
            }

            canvas.width = 200;
            canvas.height = 200;

            const size = Math.min(img.width, img.height);
            const xOffset = (img.width - size) / 2;
            const yOffset = (img.height - size) / 2;

            // Draw and crop to 200x200
            ctx.drawImage(
                img,
                xOffset, yOffset, size, size, // Source (centered square)
                0, 0, 200, 200                // Destination
            );

            canvas.toBlob((blob) => {
                if (blob) resolve(blob);
                else reject(new Error('Canvas to Blob conversion failed'));
            }, 'image/webp', 0.8);
            
            URL.revokeObjectURL(img.src);
        };

        img.onerror = () => reject(new Error('Failed to load image for resizing'));
    });
}

/**
 * Loads an image from a URL and converts it to a File-like object or Blob for processing.
 */
export async function fetchImageAsBlob(url: string): Promise<Blob> {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Failed to fetch image from URL');
    return await response.blob();
}
