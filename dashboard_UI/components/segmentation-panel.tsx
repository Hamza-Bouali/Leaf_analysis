'use client'

import { useRef, useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'

interface SegmentationData {
  mask: string
  classes: string[]
  class_percentages: { [key: string]: number }
}

interface SegmentationPanelProps {
  originalImage: string
  segmentationData: SegmentationData
}

const classColors: { [key: string]: [number, number, number] } = {
  background: [229, 226, 221],
  leaf: [67, 101, 6],
  miner: [102, 74, 0],
  rust: [226, 200, 31],
  phoma: [58, 31, 0],
}

export function SegmentationPanel({
  originalImage,
  segmentationData,
}: SegmentationPanelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [opacity, setOpacity] = useState(50)
  const [enabledClasses, setEnabledClasses] = useState<Set<string>>(
    new Set(segmentationData.classes)
  )
  const [hoveredClass, setHoveredClass] = useState<string | null>(null)

  useEffect(() => {
    if (!canvasRef.current || !originalImage || !segmentationData.mask) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height

      // Draw original image
      ctx.drawImage(img, 0, 0)

      // Load and draw segmentation mask
      const maskImg = new Image()
      maskImg.crossOrigin = 'anonymous'
      maskImg.onload = () => {
        // Create offscreen canvas for mask processing
        const maskCanvas = document.createElement('canvas')
        maskCanvas.width = maskImg.width
        maskCanvas.height = maskImg.height
        const maskCtx = maskCanvas.getContext('2d')
        if (!maskCtx) return

        maskCtx.drawImage(maskImg, 0, 0)
        const imageData = maskCtx.getImageData(
          0,
          0,
          maskCanvas.width,
          maskCanvas.height
        )
        const data = imageData.data

        // Apply class filtering and opacity
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i]
          const g = data[i + 1]
          const b = data[i + 2]

          // Find matching class by color
          let matchedClass = ''
          for (const [className, [cr, cg, cb]] of Object.entries(classColors)) {
            if (Math.abs(r - cr) < 5 && Math.abs(g - cg) < 5 && Math.abs(b - cb) < 5) {
              matchedClass = className
              break
            }
          }

          // Hide if class not enabled
          if (matchedClass && !enabledClasses.has(matchedClass)) {
            data[i + 3] = 0
          } else {
            data[i + 3] = (opacity / 100) * 200
          }
        }

        maskCtx.putImageData(imageData, 0, 0)

        // Overlay mask on canvas
        ctx.globalAlpha = 1
        ctx.drawImage(maskCanvas, 0, 0)
      }
      maskImg.src = segmentationData.mask
    }
    img.src = originalImage
  }, [originalImage, segmentationData, opacity, enabledClasses])

  const toggleClass = (className: string) => {
    const newEnabled = new Set(enabledClasses)
    if (newEnabled.has(className)) {
      newEnabled.delete(className)
    } else {
      newEnabled.add(className)
    }
    setEnabledClasses(newEnabled)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Segmentation Analysis</CardTitle>
        <CardDescription>
          Disease detection and classification on leaf surface
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-4">Original Image</h4>
            <img
              src={originalImage || "/placeholder.svg"}
              alt="Original leaf"
              className="w-full rounded-lg border"
            />
          </div>

          <div>
            <h4 className="font-semibold mb-4">Segmentation Mask</h4>
            <canvas
              ref={canvasRef}
              className="w-full rounded-lg border bg-muted max-h-80"
            />
          </div>
        </div>

        <div className="space-y-4 p-4 bg-muted rounded-lg">
          <div>
            <label className="text-sm font-medium">Mask Opacity: {opacity}%</label>
            <Slider
              value={[opacity]}
              onValueChange={(value) => setOpacity(value[0])}
              min={0}
              max={100}
              step={5}
              className="mt-2"
            />
          </div>

          <div>
            <label className="text-sm font-medium mb-3 block">
              Toggle Disease Classes
            </label>
            <div className="grid grid-cols-2 gap-3">
              {segmentationData.classes.map((className) => (
                <div
                  key={className}
                  onMouseEnter={() => setHoveredClass(className)}
                  onMouseLeave={() => setHoveredClass(null)}
                >
                  <label className="flex items-center gap-3 cursor-pointer p-2 rounded hover:bg-background/50 transition">
                    <input
                      type="checkbox"
                      checked={enabledClasses.has(className)}
                      onChange={() => toggleClass(className)}
                      className="rounded"
                    />
                    <div
                      className="w-5 h-5 rounded"
                      style={{
                        backgroundColor: `rgb(${classColors[className]?.join(',') || '128,128,128'})`,
                      }}
                    />
                    <span className="text-sm">{className}</span>
                    {hoveredClass === className && (
                      <span className="ml-auto text-xs text-muted-foreground">
                        {(segmentationData.class_percentages[className] || 0).toFixed(2)}%
                      </span>
                    )}
                  </label>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
