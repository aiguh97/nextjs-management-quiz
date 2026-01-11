"use client"

import type React from "react"

import { useRef, useState } from "react"
import { Upload, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { toast } from "sonner"

interface FileUploadProps {
  accept: string
  onUpload: (url: string, type: string) => void
  value?: string
  type: "image" | "audio"
}

export function FileUpload({ accept, onUpload, value, type }: FileUploadProps) {
  const [uploading, setUploading] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    try {
      const formData = new FormData()
      formData.append("file", file)

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || "Upload failed")
      }

      const data = await res.json()
      onUpload(data.url, data.type)
      toast.success("File uploaded successfully")
    } catch (error) {
      console.error("[v0] Upload error:", error)
      toast.error(error instanceof Error ? error.message : "Failed to upload file")
    } finally {
      setUploading(false)
      if (fileInputRef.current) {
        fileInputRef.current.value = ""
      }
    }
  }

  const handleRemove = () => {
    onUpload("", type)
  }

  if (value) {
    return (
      <div className="space-y-2">
        {type === "image" ? (
          <div className="relative">
            <img
              src={value || "/placeholder.svg"}
              alt="Uploaded"
              className="max-w-full rounded-lg border max-h-64 object-contain bg-muted"
            />
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2"
              onClick={handleRemove}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            <audio controls className="w-full">
              <source src={value} />
              Your browser does not support audio playback.
            </audio>
            <Button type="button" variant="outline" size="sm" onClick={handleRemove}>
              <X className="mr-2 h-4 w-4" />
              Remove Audio
            </Button>
          </div>
        )}
      </div>
    )
  }

  return (
    <div>
      <input ref={fileInputRef} type="file" accept={accept} onChange={handleFileChange} className="hidden" />
      <Button
        type="button"
        variant="outline"
        onClick={() => fileInputRef.current?.click()}
        disabled={uploading}
        className="w-full"
      >
        <Upload className="mr-2 h-4 w-4" />
        {uploading ? "Uploading..." : `Upload ${type === "image" ? "Image" : "Audio"}`}
      </Button>
    </div>
  )
}
