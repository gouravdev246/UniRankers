import multer from "multer"
import fs from "fs"
import path from "path"
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// Resolve the root public/temp directory (two levels up from src/middlewares)
const uploadDir = path.join(__dirname, "../../public/temp");

// Ensure directory exists
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadDir)
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + '-' + file.originalname)
  }
})

 export const upload = multer({ 
    storage: storage ,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50 MB max per file
    }
 })