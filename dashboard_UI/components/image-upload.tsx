'use client'

import React from "react"

import { useRef, useState } from 'react'
import { Upload, X, Loader2, ZoomIn, ZoomOut } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface ImageUploadProps {
  onImageUpload: (file: File) => void
  onAnalyze: () => Promise<void>
  uploadedImage: string | null
  loading: boolean
  error: string | null
}

export function ImageUpload({
  onImageUpload,
  onAnalyze,
  uploadedImage,
  loading,
  error,
}: ImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [zoom, setZoom] = useState(100)

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const files = e.dataTransfer.files
    if (files.length > 0) {
      const file = files[0]
      if (file.type.startsWith('image/')) {
        onImageUpload(file)
      }
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.currentTarget.files
    if (files && files.length > 0) {
      onImageUpload(files[0])
    }
  }

  const handleRemoveImage = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Coffee Leaf Image</CardTitle>
        <CardDescription>
          Drag and drop or click to upload. Supported formats: JPG, PNG
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!uploadedImage ? (
          <div
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className="border-2 border-dashed border-border rounded-lg p-12 text-center cursor-pointer hover:bg-muted/50 transition"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
            <h3 className="font-semibold mb-2">Drag and drop your image here</h3>
            <p className="text-sm text-muted-foreground">
              or click to browse (JPG, PNG)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="relative bg-muted rounded-lg overflow-hidden">
              <div
                className="flex items-center justify-center"
                style={{
                  height: '400px',
                  overflow: 'auto',
                }}
              >
                <img
                  src={uploadedImage || "/placeholder.svg"}
                  alt="Uploaded leaf"
                  style={{
                    maxWidth: '100%',
                    maxHeight: '100%',
                    transform: `scale(${zoom / 100})`,
                    transition: 'transform 0.2s',
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setZoom(Math.max(50, zoom - 10))}
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium w-12 text-center">
                  {zoom}%
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setZoom(Math.min(200, zoom + 10))}
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleRemoveImage}
              >
                <X className="h-4 w-4 mr-2" />
                Remove
              </Button>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-destructive/10 text-destructive text-sm rounded-md">
            {error}
          </div>
        )}

        <Button
          onClick={onAnalyze}
          disabled={!uploadedImage || loading}
          className="w-full"
          size="lg"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            'Analyze Image'
          )}
        </Button>
      </CardContent>
    </Card>
  )
}
