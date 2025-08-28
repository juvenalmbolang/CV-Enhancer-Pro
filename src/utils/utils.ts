import * as fs from 'fs';
// import * as pdf from 'pdf-parse';
import * as mammoth from 'mammoth';
import * as Sharp from 'sharp';
import * as Tesseract from 'tesseract.js';
import * as path from 'path';
import * as pdf from 'pdf-poppler';


// Cette fonction permet d'extraire les données d'un fichier, qu'il soit PDF, DOCX, image ou texte
// Elle gère les différents types de fichiers et utilise les bibliothèques appropriées pour chaque
export async function extractDataFromFile(
  file: Express.Multer.File,
): Promise<string> {
  const fileExtension = file.originalname.split('.').pop()?.toLowerCase();

  if (fileExtension === 'pdf') {
    // let pdfFile = fs.readFileSync(file.path);
    // const dataExtractedFromFilePdf = await pdf(pdfFile).then((data) => {
    //   // Here you would implement your logic to extract data from the PDF text
    //   return data.text;
    // });
    // return dataExtractedFromFilePdf;
    // return '';
    return await preprocessPdf(file);
  } else if (fileExtension === 'docx' || fileExtension === 'doc') {
    try {
      const result = await mammoth.extractRawText({ path: file.path });

      return result.value;
    } catch (err) {
      console.error(err);
      throw new Error(
        `Erreur lors de l'extraction du texte brut du fichier DOCX : ${err.message}`,
      );
    }
  } else if (
    ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileExtension || '')
  ) {
    const processedImage = await preprocessImage(file.path);
    const worker = await Tesseract.createWorker(['fra', 'eng']);
    await worker.setParameters({
      tessedit_pageseg_mode: Tesseract.PSM.AUTO, // Mode segmentation: détection de bloc uniforme
    });

    const { data } = await worker.recognize(processedImage);
    await worker.terminate();

    return data.text;
  } else if (fileExtension === 'txt') {
    const dataExtractedFromFileTxt = fs.readFileSync(file.path, 'utf8');
    return dataExtractedFromFileTxt;
  } else {
    throw new Error('Unsupported file type');
  }
}

//Cette fonction permet de prétraiter l'image pour améliorer la reconnaissance OCR
//Elle redimensionne l'image, améliore la netteté, applique une binarisation
export async function preprocessImage(imagePath: string): Promise<string> {
  const outputPath = `${imagePath}_processed.jpg`;

  await Sharp(imagePath)
    .resize({ width: 2000, withoutEnlargement: true }) // Agrandir pour une meilleure résolution
    .sharpen({ sigma: 2 }) // Améliorer la netteté
    .threshold(150) // Binarisation pour améliorer le contraste
    .normalize() // Ajuster les niveaux de couleur
    .gamma(1.5) // Améliorer les détails
    .toFile(outputPath);

  return outputPath;
}

export async function preprocessPdf(
  file: Express.Multer.File,
): Promise<string> {
  if (!file.path) {
    throw new Error('Le chemin du fichier est undefined');
  }

  const outDir = './temp';
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir);
  }

  const opts = {
    format: 'jpg',
    out_dir: outDir,
    out_prefix: path.basename(file.path, path.extname(file.path)),
    page: null, // toutes les pages
  };

  // 1) Conversion PDF → Images
  await pdf.convert(file.path, opts);

  // 2) Récupérer les images générées
  const files = fs
    .readdirSync(outDir)
    .filter((f) => f.startsWith(opts.out_prefix) && f.endsWith('.jpg'))
    .sort(); // pour les avoir dans l’ordre

  // 3) Configurer Tesseract
  const worker = await Tesseract.createWorker('eng+fra');

  let fullText = '';

  for (const image of files) {
    const imagePath = path.join(outDir, image);

    // 4) Amélioration avec Sharp (N&B + seuil binaire pour OCR)
    const processedBuffer = await Sharp(imagePath)
      .grayscale() // noir et blanc
      .normalise() // contraste
      .threshold(160) // binarisation
      .sharpen() // accentuer contours
      .toBuffer();

    // 5) OCR avec Tesseract
    const {
      data: { text },
    } = await worker.recognize(processedBuffer);

    fullText += `\n--- Page ${files.indexOf(image) + 1} ---\n`;
    fullText += text;
  }

  await worker.terminate();

  return fullText.trim();
}
