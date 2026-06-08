/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Redimensiona e comprime uma string Base64 ou File de imagem para economizar espaço no localStorage.
 */
export function compressImage(
  fileOrBase64: File | string,
  maxWidth: number = 600,
  maxHeight: number = 600,
  quality: number = 0.7
): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();

    img.onload = () => {
      // Calcula as novas dimensões mantendo o aspect ratio
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Não foi possível obter o contexto 2D do Canvas.'));
        return;
      }

      // Desenha imagem redimensionada
      ctx.drawImage(img, 0, 0, width, height);

      // Exporta como JPEG comprimido
      const compressedBase64 = canvas.toDataURL('image/jpeg', quality);
      resolve(compressedBase64);
    };

    img.onerror = (err) => {
      reject(err);
    };

    if (fileOrBase64 instanceof File) {
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          img.src = e.target.result as string;
        } else {
          reject(new Error('Erro ao ler arquivo.'));
        }
      };
      reader.onerror = () => reject(new Error('Erro de leitura de arquivo.'));
      reader.readAsDataURL(fileOrBase64);
    } else {
      img.src = fileOrBase64;
    }
  });
}
