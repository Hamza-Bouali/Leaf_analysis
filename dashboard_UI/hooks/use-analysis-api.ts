'use client';

import { useState, useCallback } from 'react'

interface ClassificationResponse {
  class: string
  probability: number
}

interface SegmentationResponse {
  mask: string
  classes: string[]
  class_percentages: { [key: string]: number }
}

interface SeverityResponse {
  severity_score: number
  severity_level: string
  details: {
    surface: number
    density: number
    gravity: number
    dispersion: number
  }
}

export function useAnalysisAPI() {
  const [uploadedImage, setUploadedImage] = useState<string | null>(null)
  const [uploadedFile, setUploadedFile] = useState<File | null>(null)
  const [classificationData, setClassificationData] =
    useState<ClassificationResponse | null>(null)
  const [segmentationData, setSegmentationData] =
    useState<SegmentationResponse | null>(null)
  const [severityData, setSeverityData] = useState<SeverityResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleImageUpload = useCallback((file: File) => {
    // Validate file
    if (!file.type.startsWith('image/')) {
      setError('Please upload a valid image file')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      // 10MB limit
      setError('Image size must be less than 10MB')
      return
    }

    // Create preview
    const reader = new FileReader()
    reader.onload = (e) => {
      const result = e.target?.result as string
      setUploadedImage(result)
      setUploadedFile(file)
      setError(null)

      // Reset analysis results
      setClassificationData(null)
      setSegmentationData(null)
      setSeverityData(null)
    }
    reader.onerror = () => {
      setError('Failed to read image file')
    }
    reader.readAsDataURL(file)
  }, [])

  const analyzeImage = useCallback(async () => {
    if (!uploadedFile) {
      setError('No image selected')
      return
    }

    setLoading(true)
    setError(null)

    try {
      // 1. Classification API
      console.log('[v0] Sending image to classification API...')
      const formDataClassification = new FormData()
      formDataClassification.append('file', uploadedFile)

      const classificationResponse = await fetch(
        'https://popular-light-ocelot.ngrok-free.app/predict',
        {
          method: 'POST',
          body: formDataClassification,
        }
      )

      if (!classificationResponse.ok) {
        throw new Error('Classification API failed')
      }

      const classificationResult =
        (await classificationResponse.json()) as ClassificationResponse
      console.log('[v0] Classification result:', classificationResult)
      setClassificationData(classificationResult)

      // 2. Segmentation API
      console.log('[v0] Sending image to segmentation API...')
      const formDataSegmentation = new FormData()
      formDataSegmentation.append('file', uploadedFile)

      const segmentationResponse = await fetch(
        'https://alive-cheetah-precisely.ngrok-free.app/predict',
        {
          method: 'POST',
          body: formDataSegmentation,
        }
      )

      if (!segmentationResponse.ok) {
        throw new Error('Segmentation API failed')
      }

      const segmentationResult =
        (await segmentationResponse.json()) as SegmentationResponse
      console.log('[v0] Segmentation result:', segmentationResult)
      setSegmentationData(segmentationResult)

      // 3. Severity API
      console.log('[v0] Sending image to severity API...')
      const formDataSeverity = new FormData()
      formDataSeverity.append('file', uploadedFile)

      const severityResponse = await fetch(
        'https://alive-cheetah-precisely.ngrok-free.app/severity',
        {
          method: 'POST',
          body: formDataSeverity,
        }
      )

      if (!severityResponse.ok) {
        throw new Error('Severity API failed')
      }

      const severityResult =
        (await severityResponse.json()) as SeverityResponse
      console.log('[v0] Severity result:', severityResult)
      setSeverityData(severityResult)

      console.log('[v0] All analyses completed successfully')
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : 'Analysis failed. Please try again.'
      console.error('[v0] Analysis error:', errorMessage)
      setError(errorMessage)

      // Clear previous results on error
      setClassificationData(null)
      setSegmentationData(null)
      setSeverityData(null)
    } finally {
      setLoading(false)
    }
  }, [uploadedFile])

  return {
    uploadedImage,
    classificationData,
    segmentationData,
    severityData,
    loading,
    error,
    handleImageUpload,
    analyzeImage,
  }
}
