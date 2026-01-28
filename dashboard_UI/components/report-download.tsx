'use client'

import { Download, ImageIcon, FileJson } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface ReportDownloadProps {
  originalImage: string
  maskImage?: string
  classificationData?: any
  segmentationData?: any
  severityData?: any
}

export function ReportDownload({
  originalImage,
  maskImage,
  classificationData,
  segmentationData,
  severityData,
}: ReportDownloadProps) {
  const downloadImage = async (imageUrl: string, filename: string) => {
    try {
      const response = await fetch(imageUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Failed to download image:', error)
    }
  }

  const downloadJSON = () => {
    const report = {
      timestamp: new Date().toISOString(),
      classification: classificationData,
      segmentation: {
        classes: segmentationData?.classes,
        class_percentages: segmentationData?.class_percentages,
      },
      severity: severityData,
    }

    const dataStr = JSON.stringify(report, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = window.URL.createObjectURL(dataBlob)
    const a = document.createElement('a')
    a.href = url
    a.download = `coffee-leaf-analysis-${new Date().getTime()}.json`
    document.body.appendChild(a)
    a.click()
    window.URL.revokeObjectURL(url)
    document.body.removeChild(a)
  }

  return (
    <div className="flex gap-3">
      <Button
        variant="outline"
        size="sm"
        onClick={() => downloadImage(originalImage, 'leaf-original.png')}
      >
        <ImageIcon className="h-4 w-4 mr-2" />
        Download Original
      </Button>

      {maskImage && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => downloadImage(maskImage, 'leaf-mask.png')}
        >
          <ImageIcon className="h-4 w-4 mr-2" />
          Download Mask
        </Button>
      )}

      <Button
        variant="outline"
        size="sm"
        onClick={downloadJSON}
      >
        <FileJson className="h-4 w-4 mr-2" />
        Download Report
      </Button>
    </div>
  )
}
