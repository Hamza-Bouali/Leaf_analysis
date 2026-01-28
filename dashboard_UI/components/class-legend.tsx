'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface SegmentationData {
  mask: string
  classes: string[]
  class_percentages: { [key: string]: number }
}

interface ClassLegendProps {
  segmentationData: SegmentationData | null
}

const classColors: { [key: string]: [number, number, number] } = {
  background: [229, 226, 221],
  leaf: [67, 101, 6],
  miner: [102, 74, 0],
  rust: [226, 200, 31],
  phoma: [58, 31, 0],
}

const classDescriptions: { [key: string]: string } = {
  background: 'Non-leaf areas or background',
  leaf: 'Healthy leaf tissue',
  miner: 'Leaf miner damage',
  rust: 'Rust disease spots',
  phoma: 'Phoma disease (brown spots)',
}

export function ClassLegend({ segmentationData }: ClassLegendProps) {
  const classes = segmentationData?.classes || Object.keys(classColors)
  const percentages = segmentationData?.class_percentages || {}

  return (
    <Card>
      <CardHeader>
        <CardTitle>Disease Classes Reference</CardTitle>
        <CardDescription>
          Color mapping and class distribution
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {classes.map((className) => {
            const color = classColors[className]
            const percentage = percentages[className] || 0

            return (
              <div
                key={className}
                className="flex items-start gap-4 p-4 rounded-lg border hover:bg-muted/50 transition"
              >
                <div
                  className="w-12 h-12 rounded-lg flex-shrink-0 border"
                  style={{
                    backgroundColor: `rgb(${color.join(',')})`,
                  }}
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold capitalize">
                    {className}
                  </h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    {classDescriptions[className] ||
                      `Class: ${className}`}
                  </p>
                  {segmentationData && (
                    <div className="mt-2 pt-2 border-t">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-medium">
                          Distribution
                        </span>
                        <span className="text-xs font-bold text-primary">
                          {percentage.toFixed(2)}%
                        </span>
                      </div>
                      <div className="w-full bg-border rounded-full h-2 mt-1 overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${Math.min(percentage, 100)}%`,
                            backgroundColor: `rgb(${color.join(',')})`,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>

        <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950 rounded-lg border border-blue-200 dark:border-blue-800">
          <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
            ℹ️ How to interpret
          </h4>
          <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
            <li>
              • <strong>Leaf</strong>: The healthy, green portions of the leaf
            </li>
            <li>
              • <strong>Diseases</strong>: Miner, Rust, and Phoma represent
              different disease types
            </li>
            <li>
              • <strong>Percentages</strong>: Show the proportion of each class
              in the analyzed image
            </li>
          </ul>
        </div>
      </CardContent>
    </Card>
  )
}
