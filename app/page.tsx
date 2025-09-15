"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Play, Square, Clock, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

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

export default function TimeTracker() {
  const [projects, setProjects] = useState<Project[]>([])
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [activeTimer, setActiveTimer] = useState<string | null>(null)
  const [currentProject, setCurrentProject] = useState<string>("")
  const [description, setDescription] = useState("")
  const [startTime, setStartTime] = useState<Date | null>(null)
  const [elapsedTime, setElapsedTime] = useState(0)
  const [newProjectName, setNewProjectName] = useState("")
  const [showAddProject, setShowAddProject] = useState(false)

  // Load data from localStorage on mount
  useEffect(() => {
    const savedProjects = localStorage.getItem("timeTracker_projects")
    const savedEntries = localStorage.getItem("timeTracker_entries")
    const savedActiveTimer = localStorage.getItem("timeTracker_activeTimer")
    const savedStartTime = localStorage.getItem("timeTracker_startTime")

    if (savedProjects) {
      setProjects(JSON.parse(savedProjects))
    } else {
      // Default projects with warm colors
      const defaultProjects = [
        { id: "1", name: "Design Work", color: "bg-amber-100 text-amber-800" },
        { id: "2", name: "Development", color: "bg-emerald-100 text-emerald-800" },
        { id: "3", name: "Meetings", color: "bg-rose-100 text-rose-800" },
      ]
      setProjects(defaultProjects)
      localStorage.setItem("timeTracker_projects", JSON.stringify(defaultProjects))
    }

    if (savedEntries) {
      const entries = JSON.parse(savedEntries).map((entry: any) => ({
        ...entry,
        startTime: new Date(entry.startTime),
        endTime: entry.endTime ? new Date(entry.endTime) : undefined,
      }))
      setTimeEntries(entries)
    }

    if (savedActiveTimer) {
      setActiveTimer(savedActiveTimer)
      setCurrentProject(savedActiveTimer)
    }

    if (savedStartTime) {
      setStartTime(new Date(savedStartTime))
    }
  }, [])

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (activeTimer && startTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime.getTime()) / 1000))
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [activeTimer, startTime])

  // Save to localStorage
  useEffect(() => {
    localStorage.setItem("timeTracker_projects", JSON.stringify(projects))
  }, [projects])

  useEffect(() => {
    localStorage.setItem("timeTracker_entries", JSON.stringify(timeEntries))
  }, [timeEntries])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`
  }

  const startTimer = () => {
    if (!currentProject) return

    const now = new Date()
    setActiveTimer(currentProject)
    setStartTime(now)
    setElapsedTime(0)

    localStorage.setItem("timeTracker_activeTimer", currentProject)
    localStorage.setItem("timeTracker_startTime", now.toISOString())
  }

  const stopTimer = () => {
    if (!activeTimer || !startTime) return

    const endTime = new Date()
    const duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000)
    const project = projects.find((p) => p.id === activeTimer)

    const newEntry: TimeEntry = {
      id: Date.now().toString(),
      projectId: activeTimer,
      projectName: project?.name || "Unknown Project",
      description: description || "No description",
      startTime,
      endTime,
      duration,
    }

    setTimeEntries((prev) => [newEntry, ...prev])
    setActiveTimer(null)
    setStartTime(null)
    setElapsedTime(0)
    setDescription("")

    localStorage.removeItem("timeTracker_activeTimer")
    localStorage.removeItem("timeTracker_startTime")
  }

  const addProject = () => {
    if (!newProjectName.trim()) return

    const colors = [
      "bg-amber-100 text-amber-800",
      "bg-emerald-100 text-emerald-800",
      "bg-rose-100 text-rose-800",
      "bg-blue-100 text-blue-800",
      "bg-purple-100 text-purple-800",
      "bg-orange-100 text-orange-800",
    ]

    const newProject: Project = {
      id: Date.now().toString(),
      name: newProjectName,
      color: colors[projects.length % colors.length],
    }

    setProjects((prev) => [...prev, newProject])
    setNewProjectName("")
    setShowAddProject(false)
  }

  const getTodayEntries = () => {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return timeEntries.filter((entry) => {
      const entryDate = new Date(entry.startTime)
      entryDate.setHours(0, 0, 0, 0)
      return entryDate.getTime() === today.getTime()
    })
  }

  const getTotalTimeToday = () => {
    return getTodayEntries().reduce((total, entry) => total + entry.duration, 0) + (activeTimer ? elapsedTime : 0)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-bold text-amber-900 text-balance">Time Tracker</h1>
          <p className="text-amber-700 text-lg">Track your time with warmth and clarity</p>
        </div>

        {/* Timer Card */}
        <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl text-amber-900 flex items-center justify-center gap-2">
              <Clock className="w-6 h-6" />
              Current Session
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Timer Display */}
            <div className="text-center">
              <div className="text-6xl font-mono font-bold text-amber-800 mb-2">{formatTime(elapsedTime)}</div>
              {activeTimer && (
                <Badge className="bg-emerald-100 text-emerald-800 text-sm">
                  {projects.find((p) => p.id === activeTimer)?.name}
                </Badge>
              )}
            </div>

            {/* Project Selection */}
            <div className="space-y-4">
              <div className="flex gap-2">
                <Select value={currentProject} onValueChange={setCurrentProject} disabled={!!activeTimer}>
                  <SelectTrigger className="flex-1 border-amber-200 focus:ring-amber-500">
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {projects.map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        <div className="flex items-center gap-2">
                          <div className={cn("w-3 h-3 rounded-full", project.color.split(" ")[0])} />
                          {project.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setShowAddProject(true)}
                  className="border-amber-200 hover:bg-amber-50"
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>

              {showAddProject && (
                <div className="flex gap-2">
                  <Input
                    placeholder="Project name"
                    value={newProjectName}
                    onChange={(e) => setNewProjectName(e.target.value)}
                    className="border-amber-200 focus:ring-amber-500"
                    onKeyDown={(e) => e.key === "Enter" && addProject()}
                  />
                  <Button onClick={addProject} className="bg-amber-600 hover:bg-amber-700">
                    Add
                  </Button>
                  <Button variant="outline" onClick={() => setShowAddProject(false)}>
                    Cancel
                  </Button>
                </div>
              )}

              <Input
                placeholder="What are you working on?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={!!activeTimer}
                className="border-amber-200 focus:ring-amber-500"
              />
            </div>

            {/* Timer Controls */}
            <div className="flex justify-center gap-4">
              {!activeTimer ? (
                <Button
                  onClick={startTimer}
                  disabled={!currentProject}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 text-lg"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Start Timer
                </Button>
              ) : (
                <Button onClick={stopTimer} className="bg-rose-600 hover:bg-rose-700 text-white px-8 py-3 text-lg">
                  <Square className="w-5 h-5 mr-2" />
                  Stop Timer
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Today's Summary */}
        <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
          <CardHeader>
            <CardTitle className="text-xl text-amber-900">Today's Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center mb-4">
              <div className="text-3xl font-bold text-amber-800">{formatTime(getTotalTimeToday())}</div>
              <p className="text-amber-600">Total time tracked today</p>
            </div>

            <div className="space-y-2">
              {getTodayEntries()
                .slice(0, 5)
                .map((entry) => (
                  <div key={entry.id} className="flex items-center justify-between p-3 bg-amber-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Badge
                        className={projects.find((p) => p.id === entry.projectId)?.color || "bg-gray-100 text-gray-800"}
                      >
                        {entry.projectName}
                      </Badge>
                      <span className="text-amber-800">{entry.description}</span>
                    </div>
                    <span className="font-mono text-amber-700">{formatTime(entry.duration)}</span>
                  </div>
                ))}

              {getTodayEntries().length === 0 && (
                <p className="text-center text-amber-600 py-4">No time entries for today yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
