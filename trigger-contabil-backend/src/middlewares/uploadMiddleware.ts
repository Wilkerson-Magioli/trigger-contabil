import multer from 'multer';
import path from 'path';
import fs from 'fs';

const pastaUploads = path.resolve('uploads');

if (!fs.existsSync(pastaUploads)) {
  fs.mkdirSync(pastaUploads);
}

const storage = multer.diskStorage({
  destination(req, file, callback) {
    callback(null, pastaUploads);
  },

  filename(req, file, callback) {
    const nomeArquivo =
      Date.now() +
      '-' +
      file.originalname.replace(/\s+/g, '-');

    callback(null, nomeArquivo);
  }
});

export const upload = multer({
  storage
});