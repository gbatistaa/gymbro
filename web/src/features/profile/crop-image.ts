/** Lado máximo da foto recortada: sobra para o avatar e para o visualizador em telas densas. */
export const CROPPED_PHOTO_MAX_SIZE = 512;

const WEBP_QUALITY = 0.9;
const JPEG_QUALITY = 0.9;
/** O JPEG não tem transparência; o fundo transparente vira esta cor em vez de preto. */
const JPEG_BACKGROUND = "#ffffff";

/** Região quadrada em pixels da imagem original, como o recorte devolve. */
export type CropArea = {
  x: number;
  y: number;
  width: number;
  height: number;
};

/** Lado da imagem final: o recorte original, limitado ao máximo e nunca menor que 1 px. */
export function croppedPhotoSize(area: CropArea): number {
  return Math.max(1, Math.min(Math.round(area.width), CROPPED_PHOTO_MAX_SIZE));
}

/** Recorta `area` da imagem em `sourceUrl` e devolve um arquivo quadrado pronto para envio. */
export async function cropToSquareFile(sourceUrl: string, area: CropArea): Promise<File> {
  const image = await loadImage(sourceUrl);
  const size = croppedPhotoSize(area);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D indisponível.");

  context.imageSmoothingQuality = "high";
  context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, size, size);

  const blob = await encode(canvas, context);
  const extension = blob.type === "image/webp" ? "webp" : "jpg";
  return new File([blob], `profile-photo.${extension}`, { type: blob.type });
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

/** WEBP mantém a transparência; navegadores que não o codificam recebem JPEG com fundo claro. */
async function encode(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
): Promise<Blob> {
  const webp = await toBlob(canvas, "image/webp", WEBP_QUALITY);
  if (webp?.type === "image/webp") return webp;

  context.globalCompositeOperation = "destination-over";
  context.fillStyle = JPEG_BACKGROUND;
  context.fillRect(0, 0, canvas.width, canvas.height);

  const jpeg = await toBlob(canvas, "image/jpeg", JPEG_QUALITY);
  if (!jpeg) throw new Error("Não foi possível gerar a imagem recortada.");
  return jpeg;
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}
