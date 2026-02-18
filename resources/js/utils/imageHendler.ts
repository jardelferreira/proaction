export async function blobUrlToFile(blobUrl: string, filename = 'image.png') {
    const res = await fetch(blobUrl);
    const blob = await res.blob();

    return new File([blob], filename, {
        type: blob.type,
        lastModified: Date.now(),
    });
}

export function trimCanvas(canvas: HTMLCanvasElement) {
    const ctx = canvas.getContext('2d')!;
    const { width, height } = canvas;
    const imageData = ctx.getImageData(0, 0, width, height).data;

    let top = null, bottom = null, left = null, right = null;

    for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
            const alpha = imageData[(y * width + x) * 4 + 3];
            if (alpha !== 0) {
                if (top === null) top = y;
                if (left === null || x < left) left = x;
                if (right === null || x > right) right = x;
                bottom = y;
            }
        }
    }

    if (top === null) return canvas;

    const trimmed = document.createElement('canvas');
    trimmed.width = right! - left! + 1;
    trimmed.height = bottom! - top! + 1;

    trimmed
        .getContext('2d')!
        .drawImage(
            canvas,
            left!,
            top!,
            trimmed.width,
            trimmed.height,
            0,
            0,
            trimmed.width,
            trimmed.height
        );

    return trimmed;
}

