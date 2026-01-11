import cloudinary from "../config/cloudinary.js"

export const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" })
    }

    // Determine resource type based on mimetype
    const resourceType = req.file.mimetype.startsWith("video")
      ? "video"
      : req.file.mimetype.startsWith("audio")
        ? "video"
        : "image"

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          resource_type: resourceType,
          folder: "quiz-app",
        },
        (error, result) => {
          if (error) reject(error)
          else resolve(result)
        },
      )

      uploadStream.end(req.file.buffer)
    })

    res.json({
      url: result.secure_url,
      type: req.file.mimetype,
      publicId: result.public_id,
    })
  } catch (error) {
    console.error("Upload error:", error)
    res.status(500).json({ message: error.message })
  }
}
