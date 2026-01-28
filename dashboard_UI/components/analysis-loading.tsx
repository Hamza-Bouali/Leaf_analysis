'use client'

import { Card, CardContent } from '@/components/ui/card'

export function AnalysisLoading() {
  return (
    <Card>
      <CardContent className="p-8">
        <div className="space-y-6">
          {/* Loading bars */}
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  Classification
                </span>
                <span className="text-xs text-muted-foreground">Processing...</span>
              </div>
              <div className="w-full h-2 bg-border rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full animate-pulse" style={{
                  animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  Segmentation
                </span>
                <span className="text-xs text-muted-foreground">Processing...</span>
              </div>
              <div className="w-full h-2 bg-border rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full animate-pulse" style={{
                  animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                  animationDelay: '0.3s',
                }} />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">
                  Severity Analysis
                </span>
                <span className="text-xs text-muted-foreground">Processing...</span>
              </div>
              <div className="w-full h-2 bg-border rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full animate-pulse" style={{
                  animation: 'pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                  animationDelay: '0.6s',
                }} />
              </div>
            </div>
          </div>

          <div className="pt-4 border-t">
            <p className="text-sm text-muted-foreground text-center">
              Analyzing your leaf image with AI models...
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
