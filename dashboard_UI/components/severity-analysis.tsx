'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'

interface SeverityData {
  severity_score: number
  severity_level: string
  details: {
    surface: number
    density: number
    gravity: number
    dispersion: number
  }
}

interface SeverityAnalysisProps {
  data: SeverityData
}

export function SeverityAnalysis({ data }: SeverityAnalysisProps) {
  const getSeverityColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'negligible':
        return 'text-green-600'
      case 'low':
        return 'text-yellow-600'
      case 'medium':
        return 'text-orange-600'
      case 'high':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  const getSeverityBgColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'negligible':
        return 'bg-green-100 text-green-900'
      case 'low':
        return 'bg-yellow-100 text-yellow-900'
      case 'medium':
        return 'bg-orange-100 text-orange-900'
      case 'high':
        return 'bg-red-100 text-red-900'
      default:
        return 'bg-gray-100 text-gray-900'
    }
  }

  const radarData = [
    {
      name: 'Surface',
      value: data.details.surface * 100,
      fullMark: 100,
    },
    {
      name: 'Density',
      value: data.details.density * 100,
      fullMark: 100,
    },
    {
      name: 'Gravity',
      value: data.details.gravity * 100,
      fullMark: 100,
    },
    {
      name: 'Dispersion',
      value: data.details.dispersion * 100,
      fullMark: 100,
    },
  ]

  const barData = [
    {
      name: 'Surface',
      value: data.details.surface * 100,
    },
    {
      name: 'Density',
      value: data.details.density * 100,
    },
    {
      name: 'Gravity',
      value: data.details.gravity * 100,
    },
    {
      name: 'Dispersion',
      value: data.details.dispersion * 100,
    },
  ]

  return (
    <Card>
      <CardHeader>
        <CardTitle>Severity Analysis</CardTitle>
        <CardDescription>
          Detailed assessment of disease spread and impact
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="grid grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold mb-4">Severity Score</h4>
            <div className="space-y-4">
              <div className="flex items-baseline gap-4">
                <span className="text-5xl font-bold text-primary">
                  {data.severity_score.toFixed(2)}
                </span>
                <span className="text-muted-foreground">/10</span>
              </div>
              <div>
                <span
                  className={`inline-block px-4 py-2 rounded-full font-semibold ${getSeverityBgColor(
                    data.severity_level
                  )}`}
                >
                  {data.severity_level}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-4">
                {data.severity_level.toLowerCase() === 'negligible' &&
                  'The disease impact is minimal. Continue monitoring.'}
                {data.severity_level.toLowerCase() === 'low' &&
                  'Low disease presence. Preventive measures recommended.'}
                {data.severity_level.toLowerCase() === 'medium' &&
                  'Moderate disease impact. Treatment may be necessary.'}
                {data.severity_level.toLowerCase() === 'high' &&
                  'Severe disease impact. Immediate intervention required.'}
              </p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4">Metric Breakdown</h4>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis domain={[0, 100]} fontSize={12} />
                <Tooltip
                  formatter={(value) => `${(value as number).toFixed(2)}%`}
                  contentStyle={{
                    backgroundColor: 'var(--color-background)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                  }}
                />
                <Bar
                  dataKey="value"
                  fill="var(--color-primary)"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="w-full max-w-md">
            <h4 className="font-semibold mb-4 text-center">
              Severity Components (Radar)
            </h4>
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="currentColor" />
                <PolarAngleAxis dataKey="name" fontSize={12} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} fontSize={12} />
                <Radar
                  name="Severity %"
                  dataKey="value"
                  stroke="var(--color-primary)"
                  fill="var(--color-primary)"
                  fillOpacity={0.5}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          {radarData.map((metric) => (
            <div key={metric.name} className="p-3 bg-muted rounded-lg">
              <p className="text-xs text-muted-foreground mb-1">{metric.name}</p>
              <p className="text-2xl font-bold">
                {metric.value.toFixed(2)}%
              </p>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
