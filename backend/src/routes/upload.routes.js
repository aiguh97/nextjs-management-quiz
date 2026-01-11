import express from "express"
import multer from "multer"
import { uploadFile } from "../controllers/upload.controller.js"
import { protect, admin } from "../middleware/auth.js"

const router = express.Router()

// Configure multer for memory storage
const storage = multer.memoryStorage()
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "audio/mpeg", "audio/wav"]
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true)
    } else {
      cb(new Error("Invalid file type"))
    }
  },
})

router.post("/", protect, admin, upload.single("file"), uploadFile)

export default router
