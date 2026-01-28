'use client'

import { useState } from 'react'
import { Sidebar } from '@/components/sidebar'
import { Navbar } from '@/components/navbar'
import { ImageUpload } from '@/components/image-upload'
import { ClassificationResult } from '@/components/classification-result'
import { SegmentationPanel } from '@/components/segmentation-panel'
import { SeverityAnalysis } from '@/components/severity-analysis'
import { ClassLegend } from '@/components/class-legend'
import { ReportDownload } from '@/components/report-download'
import { AnalysisLoading } from '@/components/analysis-loading'
import { useAnalysisAPI } from '@/hooks/use-analysis-api'

export default function Dashboard() {
  const [currentPage, setCurrentPage] = useState<'analyze' | 'classes' | 'severity' | 'health'>('analyze')
  const {
    uploadedImage,
    classificationData,
    segmentationData,
    severityData,
    loading,
    error,
    handleImageUpload,
    analyzeImage,
  } = useAnalysisAPI()

  return (
    <div className="flex h-screen bg-background">
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar />
        <main className="flex-1 overflow-auto p-8">
          {currentPage === 'analyze' && (
            <div className="space-y-6 max-w-6xl">
              <h1 className="text-3xl font-bold">Image Analysis</h1>
              
              <ImageUpload
                onImageUpload={handleImageUpload}
                onAnalyze={analyzeImage}
                uploadedImage={uploadedImage}
                loading={loading}
                error={error}
              />

              {uploadedImage && loading && (
                <AnalysisLoading />
              )}

              {uploadedImage && !loading && (
                <>
                  {classificationData && (
                    <ClassificationResult data={classificationData} />
                  )}

                  {segmentationData && (
                    <>
                      <SegmentationPanel
                        originalImage={uploadedImage}
                        segmentationData={segmentationData}
                      />
                      <ClassLegend segmentationData={segmentationData} />
                    </>
                  )}

                  {severityData && (
                    <SeverityAnalysis data={severityData} />
                  )}

                  {classificationData && segmentationData && severityData && (
                    <div className="bg-card rounded-lg border p-6">
                      <h3 className="font-semibold mb-4">Export Results</h3>
                      <ReportDownload
                        originalImage={uploadedImage}
                        maskImage={segmentationData.mask}
                        classificationData={classificationData}
                        segmentationData={segmentationData}
                        severityData={severityData}
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {currentPage === 'classes' && (
            <div className="max-w-2xl">
              <h1 className="text-3xl font-bold mb-6">Disease Classes</h1>
              <ClassLegend segmentationData={null} />
            </div>
          )}

          {currentPage === 'severity' && (
            <div className="max-w-4xl">
              <h1 className="text-3xl font-bold mb-6">Severity Analytics</h1>
              <p className="text-muted-foreground">Analyze severity patterns from your uploaded images.</p>
            </div>
          )}

          {currentPage === 'health' && (
            <div className="max-w-4xl">
              <h1 className="text-3xl font-bold mb-6">API Health</h1>
              <p className="text-muted-foreground">Monitor API status and connectivity.</p>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
