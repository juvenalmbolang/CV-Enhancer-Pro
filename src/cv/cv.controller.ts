import {
  Body,
  Controller,
  Post,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { CvService } from './cv.service';
import {
  FileFieldsInterceptor,
} from '@nestjs/platform-express';
import multerOptions from 'src/config/multer.config';

@Controller('cv')
export class CvController {
  constructor(private readonly cvService: CvService) {}

  @Post('upload')
  @UseInterceptors(
    FileFieldsInterceptor(
      [
        { name: 'cvFile', maxCount: 1 },
        { name: 'jobDescriptionFile', maxCount: 1 },
      ],
      multerOptions,
    ),
  )
  uploadCv(
    @UploadedFiles()
    files: {
      cvFile?: Express.Multer.File[];
      jobDescriptionFile?: Express.Multer.File[];
    },
    @Body('cvForm') cvForm: string,
    @Body('jobDescriptionText') jobDescriptionText: string,
  ) {
    const cvFile = files.cvFile?.[0];
    const jobDescriptionFile = files.jobDescriptionFile?.[0];

    // if (!cvFile) {
    //   throw new Error('File is required');
    // }
    // console.log(cvFile);
    // return

    if (cvFile) {
      console.log('cvFile', cvFile);
      if (jobDescriptionText) {
        return this.cvService.enhancementCv(
          cvFile,
          undefined,
          jobDescriptionText,
          undefined,
        );
      } else if (jobDescriptionFile) {
        return this.cvService.enhancementCv(
          cvFile,
          undefined,
          undefined,
          jobDescriptionFile,
        );
      }else{
        return this.cvService.enhancementCv(cvFile);
      }
      // jobDescriptionText = job_description;
      // return this.cvService.enhancementCv(cvFile, undefined, jobDescriptionText, undefined);
    } else if (cvForm) {
      console.log('cvForm', cvForm);
      if (jobDescriptionText) {
        return this.cvService.enhancementCv(
          undefined,
          cvForm,
          jobDescriptionText,
          undefined,
        );
      } else if (jobDescriptionFile) {
        return this.cvService.enhancementCv(
          undefined,
          cvForm,
          undefined,
          jobDescriptionFile,
        );
      }else{
        return this.cvService.enhancementCv(undefined, cvForm);
      }
    } else {
      throw new Error('cvFile or cvForm is required');
    }
  }

  // @Post('uploads')
  // @UseInterceptors(FilesInterceptor('files', 4, multerOptions))
  // uploadCvs(@UploadedFiles() files: Array<Express.Multer.File>){
  //   if (!files || files.length === 0) {
  //     throw new Error('File is required');
  //   }
  //   console.log(files);
  //   if (files.length > 4) {
  //     throw new Error('You can only upload a maximum of 4 files');
  //   }
  //   return this.cvService.extractDataFromCvImages(files) ;
  // }

  // // @Post('suggestion')
  // // @UseInterceptors(FileInterceptor('file', multerOptions))
  // // enhancementCv(@UploadedFile() file: Express.Multer.File, jobDescriptionText?: string, jobDescriptionFile?: Express.Multer.File) {
  // //   if (!file) {
  // //     throw new Error('File is required');
  // //   }
  // //   console.log(file);
  // //   return this.cvService.enhancementCv(file, jobDescriptionText, jobDescriptionFile);

  // // }
}
