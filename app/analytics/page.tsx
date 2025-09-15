"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart"
import { Calendar, Clock, TrendingUp, BarChart3, PieChartIcon } from "lucide-react"

interface Project {
  id: string
  name: string
  color: string
}

interface TimeEntry {
  id: string
  projectId: string
  projectName: string
  description: string
  startTime: Date
  endTime?: Date
  duration: number
}

export default function AnalyticsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [timeRange, setTimeRange] = useState("week") // week, month, year
  const [selectedProject, setSelectedProject] = useState("all")

  // Load data from localStorage
  useEffect(() => {
    const savedProjects = localStorage.getItem("timeTracker_projects")
    const savedEntries = localStorage.getItem("timeTracker_entries")

    if (savedProjects) {
      setProjects(JSON.parse(savedProjects))
    }

    if (savedEntries) {
      const entries = JSON.parse(savedEntries).map((entry: any) => ({
        ...entry,
        startTime: new Date(entry.startTime),
        endTime: entry.endTime ? new Date(entry.endTime) : undefined,
      }))
      setTimeEntries(entries)
    }
  }, [])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  const getFilteredEntries = () => {
    const now = new Date()
    const startDate = new Date()

    switch (timeRange) {
      case "week":
        startDate.setDate(now.getDate() - 7)
        break
      case "month":
        startDate.setMonth(now.getMonth() - 1)
        break
      case "year":
        startDate.setFullYear(now.getFullYear() - 1)
        break
    }

    let filtered = timeEntries.filter((entry) => new Date(entry.startTime) >= startDate)

    if (selectedProject !== "all") {
      filtered = filtered.filter((entry) => entry.projectId === selectedProject)
    }

    return filtered
  }

  const getProjectTimeData = () => {
    const filtered = getFilteredEntries()
    const projectTimes = new Map<string, number>()

    filtered.forEach((entry) => {
      const current = projectTimes.get(entry.projectName) || 0
      projectTimes.set(entry.projectName, current + entry.duration)
    })

    return Array.from(projectTimes.entries())
      .map(([name, duration]) => ({
        name,
        duration,
        hours: Math.round((duration / 3600) * 10) / 10,
        color: projects.find((p) => p.name === name)?.color || "bg-gray-100 text-gray-800",
      }))
      .sort((a, b) => b.duration - a.duration)
  }

  const getDailyTimeData = () => {
    const filtered = getFilteredEntries()
    const dailyTimes = new Map<string, number>()

    filtered.forEach((entry) => {
      const date = new Date(entry.startTime).toLocaleDateString()
      const current = dailyTimes.get(date) || 0
      dailyTimes.set(date, current + entry.duration)
    })

    return Array.from(dailyTimes.entries())
      .map(([date, duration]) => ({
        date,
        hours: Math.round((duration / 3600) * 10) / 10,
      }))
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(-14) // Last 14 days
  }

  const getTotalStats = () => {
    const filtered = getFilteredEntries()
    const totalTime = filtered.reduce((sum, entry) => sum + entry.duration, 0)
    const totalSessions = filtered.length
    const avgSessionTime = totalSessions > 0 ? totalTime / totalSessions : 0
    const uniqueDays = new Set(filtered.map((entry) => new Date(entry.startTime).toDateString())).size

    return {
      totalTime,
      totalSessions,
      avgSessionTime,
      uniqueDays,
      avgDailyTime: uniqueDays > 0 ? totalTime / uniqueDays : 0,
    }
  }

  const projectTimeData = getProjectTimeData()
  const dailyTimeData = getDailyTimeData()
  const stats = getTotalStats()

  const COLORS = ["#f59e0b", "#10b981", "#ef4444", "#3b82f6", "#8b5cf6", "#f97316", "#06b6d4", "#ec4899"]

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-amber-900 text-balance">Analytics Dashboard</h1>
          <p className="text-amber-700 text-lg">Insights into your time tracking patterns</p>
        </div>

        {/* Filters */}
        <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
          <CardContent className="pt-6">
            <div className="flex gap-4 items-center">
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4 text-amber-600" />
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger className="w-32 border-amber-200 focus:ring-amber-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">Last Week</SelectItem>
                    <SelectItem value="month">Last Month</SelectItem>
                    <SelectItem value="year">Last Year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Select value={selectedProject} onValueChange={setSelectedProject}>
                <SelectTrigger className="w-48 border-amber-200 focus:ring-amber-500">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Projects</SelectItem>
                  {projects.map((project) => (
                    <SelectItem key={project.id} value={project.id}>
                      {project.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-5 h-5 text-amber-600" />
                <h3 className="font-semibold text-amber-900">Total Time</h3>
              </div>
              <div className="text-3xl font-bold text-amber-800">{formatTime(stats.totalTime)}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-5 h-5 text-emerald-600" />
                <h3 className="font-semibold text-amber-900">Sessions</h3>
              </div>
              <div className="text-3xl font-bold text-amber-800">{stats.totalSessions}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <h3 className="font-semibold text-amber-900">Avg Session</h3>
              </div>
              <div className="text-3xl font-bold text-amber-800">{formatTime(stats.avgSessionTime)}</div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 mb-2">
                <Calendar className="w-5 h-5 text-purple-600" />
                <h3 className="font-semibold text-amber-900">Daily Avg</h3>
              </div>
              <div className="text-3xl font-bold text-amber-800">{formatTime(stats.avgDailyTime)}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Project Time Distribution */}
          <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl text-amber-900 flex items-center gap-2">
                <PieChartIcon className="w-5 h-5" />
                Time by Project
              </CardTitle>
            </CardHeader>
            <CardContent>
              {projectTimeData.length > 0 ? (
                <ChartContainer
                  config={{
                    duration: {
                      label: "Duration",
                      color: "hsl(var(--chart-1))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={projectTimeData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="hours"
                        label={({ name, hours }) => `${name}: ${hours}h`}
                      >
                        {projectTimeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent />} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-amber-600">
                  No data available for the selected period
                </div>
              )}
            </CardContent>
          </Card>

          {/* Daily Time Trend */}
          <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl text-amber-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Daily Time Trend
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dailyTimeData.length > 0 ? (
                <ChartContainer
                  config={{
                    hours: {
                      label: "Hours",
                      color: "hsl(var(--chart-2))",
                    },
                  }}
                  className="h-[300px]"
                >
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyTimeData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(value) =>
                          new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric" })
                        }
                      />
                      <YAxis tick={{ fontSize: 12 }} />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="hours"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        dot={{ fill: "#f59e0b" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartContainer>
              ) : (
                <div className="h-[300px] flex items-center justify-center text-amber-600">
                  No data available for the selected period
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Project Breakdown */}
        <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-amber-900 flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              Project Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent>
            {projectTimeData.length > 0 ? (
              <ChartContainer
                config={{
                  hours: {
                    label: "Hours",
                    color: "hsl(var(--chart-1))",
                  },
                }}
                className="h-[400px]"
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={projectTimeData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <ChartTooltip content={<ChartTooltipContent />} />
                    <Bar dataKey="hours" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </ChartContainer>
            ) : (
              <div className="h-[400px] flex items-center justify-center text-amber-600">
                No data available for the selected period
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-amber-900">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {getFilteredEntries()
                .slice(0, 10)
                .map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge
                        className={projects.find((p) => p.id === entry.projectId)?.color || "bg-gray-100 text-gray-800"}
                      >
                        {entry.projectName}
                      </Badge>
                      <span className="text-amber-800">{entry.description}</span>
                      <span className="text-sm text-amber-600">{new Date(entry.startTime).toLocaleDateString()}</span>
                    </div>
                    <span className="font-mono text-amber-700">{formatTime(entry.duration)}</span>
                  </div>
                ))}

              {getFilteredEntries().length === 0 && (
                <p className="text-center text-amber-600 py-8">No time entries found for the selected period</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
