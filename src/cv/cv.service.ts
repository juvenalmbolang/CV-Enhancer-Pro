import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as pdf from 'pdf-parse';
import * as mammoth from 'mammoth';
import * as Tesseract from 'tesseract.js';
import { ocrSpace } from 'ocr-space-api-wrapper';
import * as dotenv from 'dotenv';
dotenv.config();
import { GoogleGenAI } from '@google/genai';
import { instructions, part1Prompt, part2Prompt } from 'src/utils/prompt';
import { UserInformation } from 'src/dtos/extracted-data.dto';
import { userInformationSchema } from 'src/utils/dataSchema';
import {
  extractDataFromFile,
  preprocessImage,
  preprocessPdf,
} from 'src/utils/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

@Injectable()
export class CvService {
  async processExtractedData(data: string): Promise<UserInformation> {
    const contents = `${part1Prompt} [ ${data} ] ${part2Prompt}`;
    console.log('contents', contents);
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: contents,
      config: {
        thinkingConfig: {
          thinkingBudget: 0, // Disables thinking
        },
      },
    });

    let text = response.text ?? '';

    //suppresion de l'eventuelle balise Markdown
    text = text.replace(/```json|```/g, '').trim();

    console.log('##################response', text);

    return userInformationSchema.parse(JSON.parse(text));
  }

  async extractDataFromCvPdf(
    file: Express.Multer.File,
  ): Promise<UserInformation> {
    // let pdfFile = fs.readFileSync(file.path);

    // const dataExtractedFromFilePdf = await pdf(pdfFile).then((data) => {
    //   // Here you would implement your logic to extract data from the PDF text
    //   return data.text;
    // });

    const dataExtractedFromFilePdf = await preprocessPdf(file);

    const processedData = await this.processExtractedData(
      dataExtractedFromFilePdf,
    );
    if (!processedData) {
      throw new Error('Failed to process extracted data');
    }
    return processedData;
  }

  async extractDataFromCvPdfWithOcr(
    file: Express.Multer.File,
  ): Promise<UserInformation> {
    try {
      const ocrResult = await ocrSpace(file.path, {
        apiKey: process.env.OCR_SPACE_API_KEY,
      });
      const processedData = await this.processExtractedData(
        ocrResult.ParsedResults[0].ParsedText,
      );
      if (!processedData) {
        throw new Error('Failed to process extracted data');
      }
      return processedData;
    } catch (error) {
      console.log('Error during OCR extraction:', error);
    }
    return {} as UserInformation; // Return an empty object or handle the error appropriately
  }

  async extractDataFromCvDocx(
    file: Express.Multer.File,
  ): Promise<UserInformation> {
    const dataExtractedFromFileDocx = await extractDataFromFile(file);
    const processedData = await this.processExtractedData(
      dataExtractedFromFileDocx,
    );
    if (!processedData) {
      throw new Error('Failed to process extracted data');
    }
    return processedData;
  }

  //Cette fonction fonctionne bien mais n'ai pas utiliser car withLayout est plus optimale
  async extractDataFromCvImg(
    file: Express.Multer.File,
  ): Promise<UserInformation> {
    const dataExtractedFromFileImg = await Tesseract.recognize(
      file.path,
      'fra',
      { logger: (m) => console.log(m) },
    ).then(({ data: { text } }) => {
      return text;
    });

    const processedData = await this.processExtractedData(
      dataExtractedFromFileImg,
    );
    if (!processedData) {
      throw new Error('Failed to process extracted data');
    }
    return processedData;
  }

  async extractDataFromCvImgWithLayout(
    file: Express.Multer.File,
  ): Promise<UserInformation> {
    const processedImage = await preprocessImage(file.path);
    const worker = await Tesseract.createWorker(['fra', 'eng']);
    await worker.setParameters({
      tessedit_pageseg_mode: Tesseract.PSM.AUTO, // Mode segmentation: détection de bloc uniforme
    });

    const { data } = await worker.recognize(processedImage);
    await worker.terminate();

    // Organiser par position (y puis x)
    if (!data.blocks) {
      const processedData = await this.processExtractedData(data.text);
      if (!processedData) {
        throw new Error('Failed to process extracted data');
      }
      return processedData;
    }
    const exitBlock = data.blocks
      .sort((a, b) => a.bbox.y0 - b.bbox.y0 || a.bbox.x0 - b.bbox.x0)
      .map((block) => block.text)
      .join('\n');
    const processedData = await this.processExtractedData(exitBlock);
    if (!processedData) {
      throw new Error('Failed to process extracted data');
    }
    return processedData;
  }

  // Fonction pour extraire les données de plusieurs images
  // Cette fonction est similaire à extractDataFromCvImgWithLayout mais pour plusieurs images
  async extractDataFromCvImages(
    files: Array<Express.Multer.File>,
  ): Promise<UserInformation> {
    const processedImages: string[] = [];
    for (const img of files) {
      const processedPath = await preprocessImage(img.path ? img.path : '');
      processedImages.push(processedPath);
    }

    const worker = await Tesseract.createWorker(['fra', 'eng']);
    await worker.setParameters({
      tessedit_pageseg_mode: Tesseract.PSM.AUTO,
    });

    let allText = '';
    for (const processedImage of processedImages) {
      const {
        data: { text },
      } = await worker.recognize(processedImage);
      allText += text + '\n';
    }
    await worker.terminate();

    const processedData = await this.processExtractedData(allText);
    if (!processedData) {
      throw new Error('Failed to process extracted data');
    }
    return processedData;
  }

  async extractDataFromCv(file: Express.Multer.File): Promise<UserInformation> {
    const fileExtension = file.originalname.split('.').pop()?.toLowerCase();

    if (fileExtension === 'pdf') {
      return this.extractDataFromCvPdf(file);
    } else if (fileExtension === 'docx' || fileExtension === 'doc') {
      return this.extractDataFromCvDocx(file);
    } else if (
      ['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(fileExtension || '')
    ) {
      return this.extractDataFromCvImgWithLayout(file);
    } else {
      throw new Error('Unsupported file type');
    }
  }

  async enhancementCv(
    cvFile?: Express.Multer.File,
    cvForm?: string,
    jobDescriptionText?: string,
    jobDescriptionFile?: Express.Multer.File,
  ) {
    let jobDescription = '';
    if (jobDescriptionText) {
      jobDescription = jobDescriptionText;
    } else if (jobDescriptionFile) {
      const jobDescFileContent = await extractDataFromFile(jobDescriptionFile);
      jobDescription = jobDescFileContent;
    }

    if (cvFile) {
      const extractedCvData = await this.extractDataFromCv(cvFile);
      if (jobDescription === '') {
        return extractedCvData;
      }
      console.log('extractedCvData', extractedCvData);
      console.log('jobDescription', jobDescription);
      const cvDataString = JSON.stringify(extractedCvData);
      const contents = [
        { text: `cv_data: ${cvDataString}` },
        { text: `job_description: ${jobDescription}` },
        { text: `instructions: ${instructions}` },
      ];

      console.log('contents', contents);
      let text = '';
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: contents,
          // config: {
          //   thinkingConfig: {
          //     thinkingBudget: 0, // Disables thinking
          //   },
          // },
        });
        text = response.text ?? '';

        console.log('response', response);
      } catch (error) {
        console.error('Erreur Gemini:', error);
        throw new Error('Erreur interne Gemini. Veuillez réessayer plus tard.');
      }
      //suppresion de l'eventuelle balise Markdown
      text = text.replace(/```json|```/g, '').trim();
      
      // Extraction du JSON avec une regex
      const jsonMatch = text.match(/({[\s\S]*})/);
      if (!jsonMatch) {
        throw new Error('Aucun JSON valide trouvé dans la réponse Gemini');
      }
      const jsonString = jsonMatch[1];

      return userInformationSchema.parse(JSON.parse(jsonString));
    } else if (cvForm) {
      const processedData = this.processExtractedData(cvForm);
      if (jobDescription === '') {
        return processedData;
      }
      const cvDataString = JSON.stringify(await processedData);
      const contents = [
        { text: `cv_data: ${cvDataString}` },
        { text: `job_description: ${jobDescription}` },
        { text: `instructions: ${instructions}` },
      ];

      console.log('contents', contents);
      let text = '';
      try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: contents,
          // config: {
          //   thinkingConfig: {
          //     thinkingBudget: 0, // Disables thinking
          //   },
          // },
        });
        text = response.text ?? '';

        console.log('response', response);
      } catch (error) {
        console.error('Erreur Gemini:', error);
        throw new Error('Erreur interne Gemini. Veuillez réessayer plus tard.');
      }

      //suppresion de l'eventuelle balise Markdown
      text = text.replace(/```json|```/g, '').trim();

      // Extraction du JSON avec une regex
      const jsonMatch = text.match(/({[\s\S]*})/);
      if (!jsonMatch) {
        throw new Error('Aucun JSON valide trouvé dans la réponse Gemini');
      }
      const jsonString = jsonMatch[1];

      const json = JSON.parse(jsonString);

      if (Array.isArray(json.skills)) {
        // Concatène tous les items en une seule chaîne
        json.skills = json.skills
          .map((cat: any) =>
            Array.isArray(cat.items) ? cat.items.join(', ') : '',
          )
          .join(', ');
      }

      return userInformationSchema.parse(json);
    }
  }
}
