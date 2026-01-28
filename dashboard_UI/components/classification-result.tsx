'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface ClassificationData {
  class: string
  probability: number
}

interface ClassificationResultProps {
  data: ClassificationData
}

export function ClassificationResult({ data }: ClassificationResultProps) {
  const isHealthy = data.class.toLowerCase() === 'healthy'
  const statusColor = isHealthy ? 'text-green-600' : 'text-yellow-600'
  const ringColor = isHealthy ? 'text-green-200' : 'text-yellow-200'

  return (
    <Card>
      <CardHeader>
        <CardTitle>Classification Result</CardTitle>
        <CardDescription>AI-powered disease diagnosis</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-12">
          <div className="flex-1">
            <h3 className="text-4xl font-bold mb-2">
              <span className={statusColor}>
                {data.class.charAt(0).toUpperCase() + data.class.slice(1)}
              </span>
            </h3>
            <p className="text-muted-foreground">
              {isHealthy
                ? 'The leaf appears healthy with no disease detected.'
                : 'Disease detected. See severity analysis for details.'}
            </p>
          </div>

          <div className="flex flex-col items-center">
            <div className="relative w-40 h-40">
              <svg
                className="w-full h-full -rotate-90"
                viewBox="0 0 120 120"
              >
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-border"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={`${(data.probability / 100) * 314.16} 314.16`}
                  className={`transition-all duration-500 ${
                    isHealthy ? 'text-green-500' : 'text-yellow-500'
                  }`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className={`text-3xl font-bold ${statusColor}`}>
                  {data.probability.toFixed(1)}%
                </span>
                <span className="text-xs text-muted-foreground mt-1">
                  confidence
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
