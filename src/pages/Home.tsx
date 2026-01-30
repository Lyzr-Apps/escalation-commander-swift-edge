import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Separator } from '@/components/ui/separator'
import { callAIAgent } from '@/utils/aiAgent'
import type { NormalizedAgentResponse } from '@/utils/aiAgent'
import {
  FaBars,
  FaChartBar,
  FaFileAlt,
  FaCog,
  FaBell,
  FaUser,
  FaPlus,
  FaFilter,
  FaDownload,
  FaSync,
  FaExclamationTriangle,
  FaClock,
  FaCheckCircle,
  FaTimesCircle,
  FaChartLine,
  FaChartPie,
  FaInbox
} from 'react-icons/fa'

// Agent IDs
const TRIAGE_AGENT_ID = "697d15bfd36f070193f5c77d"
const ANALYTICS_AGENT_ID = "697d15d9066158e77fde4d5b"
const REPORT_AGENT_ID = "697d15f8066158e77fde4d5f"

// TypeScript Interfaces based on actual test responses

// Triage Analysis Agent Response
interface QueueSummary {
  total_escalations: number
  critical_count: number
  high_priority_count: number
  sla_at_risk_count: number
}

interface PriorityItem {
  escalation_id?: string
  customer?: string
  severity?: string
  reason?: string
  recommendation?: string
}

interface TriageResult {
  queue_summary: QueueSummary
  priority_items: PriorityItem[]
  daily_action_priorities: string[]
  insights: string
}

// Escalation Analytics Agent Response
interface TrendSummary {
  time_period: string
  total_escalations: number
  change_from_previous: number
  trend_direction: string
}

interface PatternItem {
  category?: string
  product?: string
  segment?: string
  count: number
  percentage_of_total: number
  trend: string
}

interface RootCauseItem {
  finding: string
  impact: string
  explanation: string
}

interface AnalyticsResult {
  trend_summary: TrendSummary
  patterns_by_category: PatternItem[]
  patterns_by_product: PatternItem[]
  patterns_by_segment: PatternItem[]
  root_cause_analysis: RootCauseItem[]
  recommendations: string[]
  insights: string
}

// Report Generator Agent Response
interface ReportMetadata {
  report_type: string
  period_start: string
  period_end: string
  generated_at: string
}

interface KeyMetrics {
  total_escalations: number
  change_from_previous: number
  avg_resolution_time_hours: number
  sla_compliance_rate: number
  critical_escalations: number
}

interface WhatsHappening {
  observation: string
  metric: string
  context: string
}

interface WhyHappening {
  trend: string
  root_cause: string
  supporting_data: string
}

interface RecommendedAction {
  priority: string
  action: string
  expected_impact: string
  owner: string
}

interface NarrativeSections {
  overview: string
  trends_analysis: string
  areas_of_concern: string
  positive_developments: string
  next_steps: string
}

interface ReportResult {
  report_metadata: ReportMetadata
  executive_summary: string
  key_metrics: KeyMetrics
  whats_happening: WhatsHappening[]
  why_its_happening: WhyHappening[]
  recommended_actions: RecommendedAction[]
  highlights: string[]
  narrative_sections: NarrativeSections
}

// Mock escalation data for the queue table
interface Escalation {
  id: string
  customer: string
  severity: 'Critical' | 'High' | 'Medium' | 'Low'
  product_area: string
  owner: string
  status: 'Open' | 'In Progress' | 'Resolved' | 'Breached'
  age_hours: number
  sla_status: 'On Track' | 'At Risk' | 'Breached'
}

const mockEscalations: Escalation[] = [
  { id: 'ESC-001', customer: 'Acme Corp', severity: 'Critical', product_area: 'Product X', owner: 'John Doe', status: 'Open', age_hours: 48, sla_status: 'Breached' },
  { id: 'ESC-002', customer: 'GlobalTech Inc', severity: 'High', product_area: 'Product Y', owner: 'Jane Smith', status: 'In Progress', age_hours: 12, sla_status: 'On Track' },
  { id: 'ESC-003', customer: 'Enterprise Solutions', severity: 'Medium', product_area: 'Product X', owner: 'Bob Johnson', status: 'Open', age_hours: 6, sla_status: 'On Track' },
  { id: 'ESC-004', customer: 'Tech Startup LLC', severity: 'High', product_area: 'Product Z', owner: 'Alice Brown', status: 'In Progress', age_hours: 24, sla_status: 'At Risk' },
  { id: 'ESC-005', customer: 'MegaCorp Ltd', severity: 'Critical', product_area: 'Product X', owner: 'John Doe', status: 'Open', age_hours: 72, sla_status: 'Breached' },
]

// Helper functions
function getSeverityColor(severity: string): string {
  switch (severity) {
    case 'Critical': return 'bg-red-500'
    case 'High': return 'bg-orange-500'
    case 'Medium': return 'bg-yellow-500'
    case 'Low': return 'bg-blue-500'
    default: return 'bg-gray-500'
  }
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'Open': return 'bg-blue-500'
    case 'In Progress': return 'bg-yellow-500'
    case 'Resolved': return 'bg-green-500'
    case 'Breached': return 'bg-red-500'
    default: return 'bg-gray-500'
  }
}

function getSLAColor(sla: string): string {
  switch (sla) {
    case 'On Track': return 'text-green-600'
    case 'At Risk': return 'text-yellow-600'
    case 'Breached': return 'text-red-600'
    default: return 'text-gray-600'
  }
}

function getPriorityColor(priority: string): string {
  switch (priority.toLowerCase()) {
    case 'high': return 'bg-red-100 text-red-800 border-red-300'
    case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-300'
    case 'low': return 'bg-blue-100 text-blue-800 border-blue-300'
    default: return 'bg-gray-100 text-gray-800 border-gray-300'
  }
}

// Inline Components

// Metric Card Component
function MetricCard({ title, value, change, icon: Icon, color }: {
  title: string
  value: string | number
  change?: string
  icon: any
  color?: string
}) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">{title}</p>
            <p className={`text-3xl font-bold mt-2 ${color || 'text-gray-900'}`}>{value}</p>
            {change && (
              <p className="text-sm text-gray-500 mt-1">{change}</p>
            )}
          </div>
          <Icon className="text-4xl text-gray-400" />
        </div>
      </CardContent>
    </Card>
  )
}

// Sidebar Navigation
function Sidebar({ activeSection, setActiveSection }: {
  activeSection: string
  setActiveSection: (section: string) => void
}) {
  const navItems = [
    { id: 'operations', label: 'Operations', icon: FaInbox },
    { id: 'analytics', label: 'Analytics', icon: FaChartBar },
    { id: 'reports', label: 'Reports', icon: FaFileAlt },
    { id: 'settings', label: 'Settings', icon: FaCog },
  ]

  return (
    <div className="w-64 bg-[#1e3a5f] text-white h-screen flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold">Escalations</h1>
        <p className="text-sm text-gray-300">Management Hub</p>
      </div>

      <nav className="flex-1 px-4">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg mb-2 transition-colors ${
              activeSection === item.id
                ? 'bg-white text-[#1e3a5f]'
                : 'text-white hover:bg-[#2a4a6f]'
            }`}
          >
            <item.icon className="text-xl" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  )
}

// Header Component
function Header({ onAddEscalation }: { onAddEscalation: () => void }) {
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <FaBars className="text-gray-600 text-xl cursor-pointer" />
          <h2 className="text-xl font-semibold text-gray-800">Escalation Management Dashboard</h2>
        </div>

        <div className="flex items-center gap-4">
          <Button onClick={onAddEscalation} className="bg-[#1e3a5f] hover:bg-[#2a4a6f]">
            <FaPlus className="mr-2" />
            Add Escalation
          </Button>
          <FaBell className="text-gray-600 text-xl cursor-pointer" />
          <div className="flex items-center gap-2">
            <FaUser className="text-gray-600 text-xl" />
            <span className="text-sm text-gray-700">Admin User</span>
          </div>
        </div>
      </div>
    </header>
  )
}

// Operations View
function OperationsView({
  triageResponse,
  onAnalyzeQueue,
  isLoading
}: {
  triageResponse: NormalizedAgentResponse | null
  onAnalyzeQueue: () => void
  isLoading: boolean
}) {
  const triageData = triageResponse?.result as TriageResult | undefined

  const openCount = triageData?.queue_summary?.total_escalations || 15
  const breachingCount = triageData?.queue_summary?.sla_at_risk_count || 3
  const avgAging = 24
  const todayIntake = 5

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard
          title="Open Escalations"
          value={openCount}
          icon={FaInbox}
        />
        <MetricCard
          title="Breaching SLA"
          value={breachingCount}
          icon={FaExclamationTriangle}
          color="text-red-600"
        />
        <MetricCard
          title="Avg Aging (hours)"
          value={avgAging}
          icon={FaClock}
        />
        <MetricCard
          title="Today's Intake"
          value={todayIntake}
          icon={FaPlus}
        />
      </div>

      {/* Action Button */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Escalation Queue</h3>
        <Button
          onClick={onAnalyzeQueue}
          disabled={isLoading}
          className="bg-[#1e3a5f] hover:bg-[#2a4a6f]"
        >
          {isLoading ? (
            <>
              <FaSync className="mr-2 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <FaChartLine className="mr-2" />
              Analyze Queue
            </>
          )}
        </Button>
      </div>

      {/* Escalation Queue Table */}
      <Card>
        <CardHeader>
          <CardTitle>Current Escalations</CardTitle>
          <CardDescription>Sort and filter escalations by priority and status</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Severity</TableHead>
                <TableHead>Product Area</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Age (hrs)</TableHead>
                <TableHead>SLA Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockEscalations.map((esc) => (
                <TableRow key={esc.id}>
                  <TableCell className="font-medium">{esc.id}</TableCell>
                  <TableCell>{esc.customer}</TableCell>
                  <TableCell>
                    <Badge className={`${getSeverityColor(esc.severity)} text-white`}>
                      {esc.severity}
                    </Badge>
                  </TableCell>
                  <TableCell>{esc.product_area}</TableCell>
                  <TableCell>{esc.owner}</TableCell>
                  <TableCell>
                    <Badge className={`${getStatusColor(esc.status)} text-white`}>
                      {esc.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{esc.age_hours}</TableCell>
                  <TableCell className={getSLAColor(esc.sla_status)}>
                    {esc.sla_status}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">Assign</Button>
                      <Button size="sm" variant="outline">Update</Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* AI Recommendations Panel */}
      {triageResponse && (
        <Card>
          <CardHeader>
            <CardTitle>AI Recommendations</CardTitle>
            <CardDescription>Prioritized actions from Triage Analysis Agent</CardDescription>
          </CardHeader>
          <CardContent>
            {triageResponse.status === 'error' ? (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-yellow-800">{triageData?.insights}</p>
                {triageData?.daily_action_priorities && triageData.daily_action_priorities.length > 0 && (
                  <ul className="mt-3 space-y-2">
                    {triageData.daily_action_priorities.map((action, i) => (
                      <li key={i} className="text-sm text-yellow-700 flex items-start gap-2">
                        <FaExclamationTriangle className="mt-1 flex-shrink-0" />
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">Queue Summary</h4>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-blue-700">Total Escalations:</span>
                      <span className="ml-2 font-semibold">{triageData?.queue_summary?.total_escalations}</span>
                    </div>
                    <div>
                      <span className="text-blue-700">Critical:</span>
                      <span className="ml-2 font-semibold">{triageData?.queue_summary?.critical_count}</span>
                    </div>
                    <div>
                      <span className="text-blue-700">High Priority:</span>
                      <span className="ml-2 font-semibold">{triageData?.queue_summary?.high_priority_count}</span>
                    </div>
                    <div>
                      <span className="text-blue-700">SLA At Risk:</span>
                      <span className="ml-2 font-semibold text-red-600">{triageData?.queue_summary?.sla_at_risk_count}</span>
                    </div>
                  </div>
                </div>

                {triageData?.priority_items && triageData.priority_items.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Priority Items</h4>
                    <div className="space-y-2">
                      {triageData.priority_items.map((item, i) => (
                        <div key={i} className="bg-gray-50 border border-gray-200 rounded p-3">
                          <div className="flex items-start justify-between">
                            <div>
                              <p className="font-medium">{item.escalation_id || `Item ${i + 1}`}</p>
                              <p className="text-sm text-gray-600">{item.customer}</p>
                              <p className="text-sm text-gray-700 mt-1">{item.recommendation}</p>
                            </div>
                            <Badge className={`${getSeverityColor(item.severity || 'Medium')} text-white`}>
                              {item.severity}
                            </Badge>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {triageData?.daily_action_priorities && triageData.daily_action_priorities.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-3">Daily Action Priorities</h4>
                    <ul className="space-y-2">
                      {triageData.daily_action_priorities.map((action, i) => (
                        <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                          <FaCheckCircle className="text-green-600 mt-1 flex-shrink-0" />
                          <span>{action}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {triageData?.insights && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="font-semibold text-green-900 mb-2">Insights</h4>
                    <p className="text-sm text-green-800">{triageData.insights}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Analytics View
function AnalyticsView({
  analyticsResponse,
  onGenerateInsights,
  isLoading
}: {
  analyticsResponse: NormalizedAgentResponse | null
  onGenerateInsights: () => void
  isLoading: boolean
}) {
  const analyticsData = analyticsResponse?.result as AnalyticsResult | undefined

  return (
    <div className="space-y-6">
      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <Label className="text-xs text-gray-600">Date Range</Label>
              <Select defaultValue="30days">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="7days">Last 7 Days</SelectItem>
                  <SelectItem value="30days">Last 30 Days</SelectItem>
                  <SelectItem value="90days">Last 90 Days</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label className="text-xs text-gray-600">Severity</Label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Severities</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex-1">
              <Label className="text-xs text-gray-600">Product Area</Label>
              <Select defaultValue="all">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Products</SelectItem>
                  <SelectItem value="productx">Product X</SelectItem>
                  <SelectItem value="producty">Product Y</SelectItem>
                  <SelectItem value="productz">Product Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2 items-end">
              <Button
                onClick={onGenerateInsights}
                disabled={isLoading}
                className="bg-[#1e3a5f] hover:bg-[#2a4a6f]"
              >
                {isLoading ? (
                  <>
                    <FaSync className="mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <FaChartLine className="mr-2" />
                    Generate Insights
                  </>
                )}
              </Button>
              <Button variant="outline">
                <FaDownload className="mr-2" />
                Export Data
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPI Cards */}
      {analyticsData && (
        <>
          <div className="grid grid-cols-5 gap-4">
            <MetricCard
              title="Total Volume"
              value={analyticsData.trend_summary.total_escalations}
              change={`${analyticsData.trend_summary.change_from_previous > 0 ? '+' : ''}${analyticsData.trend_summary.change_from_previous}%`}
              icon={FaChartLine}
            />
            <MetricCard
              title="MTTR (hours)"
              value="19.2"
              change="-7.7%"
              icon={FaClock}
            />
            <MetricCard
              title="First Response"
              value="2.4h"
              change="+0.3h"
              icon={FaCheckCircle}
            />
            <MetricCard
              title="SLA Breach Rate"
              value="8.3%"
              change="-1.2%"
              icon={FaExclamationTriangle}
              color="text-orange-600"
            />
            <MetricCard
              title="Reopen Rate"
              value="3.1%"
              change="+0.5%"
              icon={FaSync}
            />
          </div>

          {/* Trend Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Trend Summary</CardTitle>
              <CardDescription>{analyticsData.trend_summary.time_period}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <FaChartLine className="text-4xl text-blue-600" />
                    <div>
                      <p className="text-3xl font-bold text-gray-900">
                        {analyticsData.trend_summary.total_escalations}
                      </p>
                      <p className="text-sm text-gray-600">Total Escalations</p>
                    </div>
                  </div>
                </div>
                <Separator orientation="vertical" className="h-16" />
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <div className={`text-2xl ${analyticsData.trend_summary.change_from_previous > 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {analyticsData.trend_summary.change_from_previous > 0 ? '+' : ''}
                      {analyticsData.trend_summary.change_from_previous}%
                    </div>
                    <div>
                      <p className="text-sm font-medium capitalize">{analyticsData.trend_summary.trend_direction}</p>
                      <p className="text-xs text-gray-600">vs. previous period</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Charts Grid */}
          <div className="grid grid-cols-2 gap-4">
            {/* By Category */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FaChartPie className="text-blue-600" />
                  By Category
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analyticsData.patterns_by_category.map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{item.category}</span>
                        <span className="text-gray-600">{item.count} ({item.percentage_of_total}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${item.percentage_of_total}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500">{item.trend}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* By Product */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FaChartBar className="text-green-600" />
                  By Product
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analyticsData.patterns_by_product.map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{item.product}</span>
                        <span className="text-gray-600">{item.count} ({item.percentage_of_total}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${item.percentage_of_total}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500">{item.trend}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* By Segment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FaChartLine className="text-purple-600" />
                  By Customer Segment
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {analyticsData.patterns_by_segment.map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{item.segment}</span>
                        <span className="text-gray-600">{item.count} ({item.percentage_of_total}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full"
                          style={{ width: `${item.percentage_of_total}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500">{item.trend}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Resolution Status - Mock Data */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FaCheckCircle className="text-orange-600" />
                  Resolution Status
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { status: 'Resolved', count: 245, percentage: 78 },
                    { status: 'In Progress', count: 42, percentage: 13.4 },
                    { status: 'Open', count: 27, percentage: 8.6 }
                  ].map((item, i) => (
                    <div key={i} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">{item.status}</span>
                        <span className="text-gray-600">{item.count} ({item.percentage}%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-orange-600 h-2 rounded-full"
                          style={{ width: `${item.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Root Cause Analysis */}
          <Card>
            <CardHeader>
              <CardTitle>Root Cause Analysis</CardTitle>
              <CardDescription>Key findings and impacts</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analyticsData.root_cause_analysis.map((item, i) => (
                  <div key={i} className="border-l-4 border-orange-500 bg-orange-50 p-4 rounded-r">
                    <h4 className="font-semibold text-orange-900 mb-2">{item.finding}</h4>
                    <p className="text-sm text-orange-800 mb-2">
                      <span className="font-medium">Impact:</span> {item.impact}
                    </p>
                    <p className="text-sm text-orange-700">{item.explanation}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card>
            <CardHeader>
              <CardTitle>AI-Generated Insights</CardTitle>
              <CardDescription>Analysis and recommendations from AI</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-900">{analyticsData.insights}</p>
              </div>

              <div>
                <h4 className="font-semibold text-gray-900 mb-3">Recommendations</h4>
                <ul className="space-y-2">
                  {analyticsData.recommendations.map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <FaCheckCircle className="text-green-600 mt-1 flex-shrink-0" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {!analyticsData && (
        <Card>
          <CardContent className="p-12 text-center">
            <FaChartBar className="text-6xl text-gray-300 mx-auto mb-4" />
            <p className="text-gray-600">Click "Generate Insights" to analyze escalation trends</p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

// Reports View
function ReportsView({
  reportResponse,
  onGenerateReport,
  isLoading
}: {
  reportResponse: NormalizedAgentResponse | null
  onGenerateReport: (type: string) => void
  isLoading: boolean
}) {
  const [activeTab, setActiveTab] = useState('weekly')
  const reportData = reportResponse?.result as ReportResult | undefined

  return (
    <div className="space-y-6">
      {/* Report Type Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="weekly">Weekly Summary</TabsTrigger>
          <TabsTrigger value="monthly">Monthly Executive Report</TabsTrigger>
          <TabsTrigger value="custom">Custom Report</TabsTrigger>
        </TabsList>

        <TabsContent value="weekly" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle>Weekly Report Configuration</CardTitle>
              <CardDescription>Configure report parameters</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Start Date</Label>
                  <Input type="date" defaultValue="2026-01-20" />
                </div>
                <div>
                  <Label>End Date</Label>
                  <Input type="date" defaultValue="2026-01-26" />
                </div>
              </div>

              <div>
                <Label className="mb-3 block">Include Sections</Label>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="metrics" defaultChecked className="rounded" />
                    <label htmlFor="metrics" className="text-sm">Key Metrics</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="trends" defaultChecked className="rounded" />
                    <label htmlFor="trends" className="text-sm">Trends Analysis</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="root-cause" defaultChecked className="rounded" />
                    <label htmlFor="root-cause" className="text-sm">Root Cause Analysis</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="checkbox" id="actions" defaultChecked className="rounded" />
                    <label htmlFor="actions" className="text-sm">Action Items</label>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => onGenerateReport('weekly')}
                  disabled={isLoading}
                  className="bg-[#1e3a5f] hover:bg-[#2a4a6f]"
                >
                  {isLoading ? (
                    <>
                      <FaSync className="mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <FaFileAlt className="mr-2" />
                      Generate Report
                    </>
                  )}
                </Button>
                {reportData && (
                  <>
                    <Button variant="outline">
                      <FaDownload className="mr-2" />
                      Download PDF
                    </Button>
                    <Button variant="outline">
                      <FaInbox className="mr-2" />
                      Share via Email
                    </Button>
                  </>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monthly" className="mt-4">
          <Card>
            <CardContent className="p-8 text-center text-gray-600">
              Monthly report configuration coming soon
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="custom" className="mt-4">
          <Card>
            <CardContent className="p-8 text-center text-gray-600">
              Custom report builder coming soon
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Report Preview */}
      {reportData && (
        <Card>
          <CardHeader>
            <CardTitle>Report Preview</CardTitle>
            <CardDescription>
              {reportData.report_metadata.report_type.charAt(0).toUpperCase() + reportData.report_metadata.report_type.slice(1)} Report: {' '}
              {new Date(reportData.report_metadata.period_start).toLocaleDateString()} - {' '}
              {new Date(reportData.report_metadata.period_end).toLocaleDateString()}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px] pr-4">
              <div className="space-y-6">
                {/* Executive Summary */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3">Executive Summary</h3>
                  <p className="text-gray-700 leading-relaxed">{reportData.executive_summary}</p>
                </div>

                <Separator />

                {/* Key Metrics */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Key Metrics</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                      <p className="text-sm text-blue-700 mb-1">Total Escalations</p>
                      <p className="text-3xl font-bold text-blue-900">{reportData.key_metrics.total_escalations}</p>
                      <p className={`text-sm mt-1 ${reportData.key_metrics.change_from_previous < 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {reportData.key_metrics.change_from_previous > 0 ? '+' : ''}
                        {reportData.key_metrics.change_from_previous}% from previous
                      </p>
                    </div>
                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                      <p className="text-sm text-green-700 mb-1">Avg Resolution Time</p>
                      <p className="text-3xl font-bold text-green-900">{reportData.key_metrics.avg_resolution_time_hours}h</p>
                      <p className="text-sm text-green-600 mt-1">-7.7% improvement</p>
                    </div>
                    <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <p className="text-sm text-purple-700 mb-1">SLA Compliance</p>
                      <p className="text-3xl font-bold text-purple-900">{reportData.key_metrics.sla_compliance_rate}%</p>
                      <p className="text-sm text-purple-600 mt-1">+1.2% improvement</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                      <p className="text-sm text-orange-700 mb-1">Critical Escalations</p>
                      <p className="text-3xl font-bold text-orange-900">{reportData.key_metrics.critical_escalations}</p>
                      <p className="text-sm text-orange-600 mt-1">Requires attention</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* What's Happening */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">What's Happening</h3>
                  <div className="space-y-3">
                    {reportData.whats_happening.map((item, i) => (
                      <div key={i} className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="font-semibold text-gray-900 mb-1">{item.observation}</h4>
                        <p className="text-sm text-gray-600 mb-2">Metric: {item.metric}</p>
                        <p className="text-sm text-gray-700">{item.context}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Why It's Happening */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Why It's Happening</h3>
                  <div className="space-y-3">
                    {reportData.why_its_happening.map((item, i) => (
                      <div key={i} className="border-l-4 border-blue-500 bg-blue-50 p-4 rounded-r">
                        <h4 className="font-semibold text-blue-900 mb-2">{item.trend}</h4>
                        <p className="text-sm text-blue-800 mb-2">
                          <span className="font-medium">Root Cause:</span> {item.root_cause}
                        </p>
                        <p className="text-sm text-blue-700">
                          <span className="font-medium">Data:</span> {item.supporting_data}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Recommended Actions */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Recommended Actions</h3>
                  <div className="space-y-3">
                    {reportData.recommended_actions.map((item, i) => (
                      <div key={i} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-gray-900">{item.action}</h4>
                          <Badge className={`${getPriorityColor(item.priority)} border`}>
                            {item.priority.toUpperCase()}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-700 mb-2">
                          <span className="font-medium">Expected Impact:</span> {item.expected_impact}
                        </p>
                        <p className="text-sm text-gray-600">
                          <span className="font-medium">Owner:</span> {item.owner}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Highlights */}
                <div>
                  <h3 className="text-xl font-bold text-gray-900 mb-4">Key Highlights</h3>
                  <ul className="space-y-2">
                    {reportData.highlights.map((highlight, i) => (
                      <li key={i} className="flex items-start gap-2 text-gray-700">
                        <FaCheckCircle className="text-green-600 mt-1 flex-shrink-0" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Separator />

                {/* Narrative Sections */}
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Overview</h4>
                    <p className="text-sm text-gray-700">{reportData.narrative_sections.overview}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Trends Analysis</h4>
                    <p className="text-sm text-gray-700">{reportData.narrative_sections.trends_analysis}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Areas of Concern</h4>
                    <p className="text-sm text-gray-700">{reportData.narrative_sections.areas_of_concern}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Positive Developments</h4>
                    <p className="text-sm text-gray-700">{reportData.narrative_sections.positive_developments}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-2">Next Steps</h4>
                    <p className="text-sm text-gray-700">{reportData.narrative_sections.next_steps}</p>
                  </div>
                </div>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}

      {/* Historical Reports */}
      <Card>
        <CardHeader>
          <CardTitle>Historical Reports</CardTitle>
          <CardDescription>Previously generated reports</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Report Type</TableHead>
                <TableHead>Period</TableHead>
                <TableHead>Generated</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="font-medium">Weekly Summary</TableCell>
                <TableCell>Jan 13-19, 2026</TableCell>
                <TableCell>Jan 20, 2026</TableCell>
                <TableCell>
                  <Button size="sm" variant="outline">
                    <FaDownload className="mr-2" />
                    Download
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="font-medium">Weekly Summary</TableCell>
                <TableCell>Jan 6-12, 2026</TableCell>
                <TableCell>Jan 13, 2026</TableCell>
                <TableCell>
                  <Button size="sm" variant="outline">
                    <FaDownload className="mr-2" />
                    Download
                  </Button>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

// Escalation Intake Form Modal
function EscalationIntakeModal({
  isOpen,
  onClose
}: {
  isOpen: boolean
  onClose: () => void
}) {
  const [formData, setFormData] = useState({
    customer: '',
    segment: '',
    severity: 'Medium',
    product_area: '',
    reason: '',
    owner: '',
    description: ''
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Escalation submitted:', formData)
    onClose()
    // Reset form
    setFormData({
      customer: '',
      segment: '',
      severity: 'Medium',
      product_area: '',
      reason: '',
      owner: '',
      description: ''
    })
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>New Escalation Intake</DialogTitle>
          <DialogDescription>
            Submit a new escalation to the queue
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="customer">Customer Name</Label>
              <Input
                id="customer"
                value={formData.customer}
                onChange={(e) => setFormData(prev => ({ ...prev, customer: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="segment">Customer Segment</Label>
              <Select
                value={formData.segment}
                onValueChange={(val) => setFormData(prev => ({ ...prev, segment: val }))}
              >
                <SelectTrigger id="segment">
                  <SelectValue placeholder="Select segment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Enterprise">Enterprise</SelectItem>
                  <SelectItem value="SMB">SMB</SelectItem>
                  <SelectItem value="Consumer">Consumer</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label>Severity</Label>
            <div className="flex gap-4 mt-2">
              {['Critical', 'High', 'Medium', 'Low'].map((sev) => (
                <label key={sev} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="severity"
                    value={sev}
                    checked={formData.severity === sev}
                    onChange={(e) => setFormData(prev => ({ ...prev, severity: e.target.value }))}
                    className="w-4 h-4"
                  />
                  <Badge className={`${getSeverityColor(sev)} text-white`}>
                    {sev}
                  </Badge>
                </label>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="product_area">Product Area</Label>
              <Select
                value={formData.product_area}
                onValueChange={(val) => setFormData(prev => ({ ...prev, product_area: val }))}
              >
                <SelectTrigger id="product_area">
                  <SelectValue placeholder="Select product" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Product X">Product X</SelectItem>
                  <SelectItem value="Product Y">Product Y</SelectItem>
                  <SelectItem value="Product Z">Product Z</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="owner">Owner</Label>
              <Select
                value={formData.owner}
                onValueChange={(val) => setFormData(prev => ({ ...prev, owner: val }))}
              >
                <SelectTrigger id="owner">
                  <SelectValue placeholder="Assign to" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="John Doe">John Doe</SelectItem>
                  <SelectItem value="Jane Smith">Jane Smith</SelectItem>
                  <SelectItem value="Bob Johnson">Bob Johnson</SelectItem>
                  <SelectItem value="Alice Brown">Alice Brown</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="reason">Escalation Reason</Label>
            <Select
              value={formData.reason}
              onValueChange={(val) => setFormData(prev => ({ ...prev, reason: val }))}
            >
              <SelectTrigger id="reason">
                <SelectValue placeholder="Select reason" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Technical Issue">Technical Issue</SelectItem>
                <SelectItem value="Billing Dispute">Billing Dispute</SelectItem>
                <SelectItem value="Feature Request">Feature Request</SelectItem>
                <SelectItem value="Service Outage">Service Outage</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={5}
              placeholder="Provide detailed information about the escalation..."
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="bg-[#1e3a5f] hover:bg-[#2a4a6f]">
              Submit Escalation
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Settings View
function SettingsView() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>Configure your escalation management preferences</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label>Organization Name</Label>
            <Input defaultValue="Acme Corporation" />
          </div>
          <div>
            <Label>Default SLA (hours)</Label>
            <Input type="number" defaultValue="24" />
          </div>
          <div>
            <Label>Email Notifications</Label>
            <div className="space-y-2 mt-2">
              <div className="flex items-center gap-2">
                <input type="checkbox" id="notify-new" defaultChecked className="rounded" />
                <label htmlFor="notify-new" className="text-sm">New escalations</label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="notify-breach" defaultChecked className="rounded" />
                <label htmlFor="notify-breach" className="text-sm">SLA breaches</label>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" id="notify-resolved" className="rounded" />
                <label htmlFor="notify-resolved" className="text-sm">Escalation resolved</label>
              </div>
            </div>
          </div>
          <Button className="bg-[#1e3a5f] hover:bg-[#2a4a6f]">
            Save Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

// Main App Component
export default function Home() {
  const [activeSection, setActiveSection] = useState('operations')
  const [showIntakeModal, setShowIntakeModal] = useState(false)

  const [triageResponse, setTriageResponse] = useState<NormalizedAgentResponse | null>(null)
  const [analyticsResponse, setAnalyticsResponse] = useState<NormalizedAgentResponse | null>(null)
  const [reportResponse, setReportResponse] = useState<NormalizedAgentResponse | null>(null)

  const [triageLoading, setTriageLoading] = useState(false)
  const [analyticsLoading, setAnalyticsLoading] = useState(false)
  const [reportLoading, setReportLoading] = useState(false)

  const handleAnalyzeQueue = async () => {
    setTriageLoading(true)
    try {
      const result = await callAIAgent(
        "Analyze the current escalation queue and provide prioritization recommendations for today's assignments. We have 15 open escalations.",
        TRIAGE_AGENT_ID
      )
      setTriageResponse(result.response)
    } catch (error) {
      console.error('Triage analysis failed:', error)
    } finally {
      setTriageLoading(false)
    }
  }

  const handleGenerateInsights = async () => {
    setAnalyticsLoading(true)
    try {
      const result = await callAIAgent(
        "Analyze escalation trends for the last 30 days. We're seeing a spike in Product X escalations - identify patterns and root causes.",
        ANALYTICS_AGENT_ID
      )
      setAnalyticsResponse(result.response)
    } catch (error) {
      console.error('Analytics generation failed:', error)
    } finally {
      setAnalyticsLoading(false)
    }
  }

  const handleGenerateReport = async (reportType: string) => {
    setReportLoading(true)
    try {
      const result = await callAIAgent(
        `Generate a ${reportType} executive report covering escalation metrics, trends, and action items for the week of January 20-26, 2026.`,
        REPORT_AGENT_ID
      )
      setReportResponse(result.response)
    } catch (error) {
      console.error('Report generation failed:', error)
    } finally {
      setReportLoading(false)
    }
  }

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar activeSection={activeSection} setActiveSection={setActiveSection} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header onAddEscalation={() => setShowIntakeModal(true)} />

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-6">
          {activeSection === 'operations' && (
            <OperationsView
              triageResponse={triageResponse}
              onAnalyzeQueue={handleAnalyzeQueue}
              isLoading={triageLoading}
            />
          )}

          {activeSection === 'analytics' && (
            <AnalyticsView
              analyticsResponse={analyticsResponse}
              onGenerateInsights={handleGenerateInsights}
              isLoading={analyticsLoading}
            />
          )}

          {activeSection === 'reports' && (
            <ReportsView
              reportResponse={reportResponse}
              onGenerateReport={handleGenerateReport}
              isLoading={reportLoading}
            />
          )}

          {activeSection === 'settings' && <SettingsView />}
        </main>
      </div>

      {/* Escalation Intake Modal */}
      <EscalationIntakeModal
        isOpen={showIntakeModal}
        onClose={() => setShowIntakeModal(false)}
      />
    </div>
  )
}
