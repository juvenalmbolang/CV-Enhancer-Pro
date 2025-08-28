import { existsSync, mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { extname } from 'path';

const multerOptions = {
  storage: diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = './public';

      if (!existsSync(uploadDir)) {
        mkdirSync(uploadDir, { recursive: true });
      }

      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const name = file.originalname.split('.')[0];
      const extension = extname(file.originalname);
      const randomName = Array(32)
        .fill(0)
        .map(() => Math.round(Math.random() * 16).toString(16))
        .join('');

      cb(null, `${name}-${randomName}${extension}`);
    },
  }),
//   fileFilter: (req, file, cb) => {
//     if (file.mimetype.match(/\/(jpg|jpeg|png|pdf|plain|docx)$/)) {
//       cb(null, true);
//     } else {
//       cb(new Error('Unsupported file type'), false);
//     }
//   },
  limits :{
    files: 4, // Maximum number of files
    fileSize: 1024 * 1024 * 5, // 5 MB
  }
};

export default multerOptions;
