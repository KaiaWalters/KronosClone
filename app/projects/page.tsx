"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Folder, Edit, Trash2, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

interface Project {
  id: string
  name: string
  color: string
  description?: string
  createdAt: Date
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

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [newProject, setNewProject] = useState({ name: "", description: "", color: "" })
  const [showAddDialog, setShowAddDialog] = useState(false)

  const colorOptions = [
    { value: "bg-amber-100 text-amber-800", label: "Amber", preview: "bg-amber-100" },
    { value: "bg-emerald-100 text-emerald-800", label: "Emerald", preview: "bg-emerald-100" },
    { value: "bg-rose-100 text-rose-800", label: "Rose", preview: "bg-rose-100" },
    { value: "bg-blue-100 text-blue-800", label: "Blue", preview: "bg-blue-100" },
    { value: "bg-purple-100 text-purple-800", label: "Purple", preview: "bg-purple-100" },
    { value: "bg-orange-100 text-orange-800", label: "Orange", preview: "bg-orange-100" },
    { value: "bg-teal-100 text-teal-800", label: "Teal", preview: "bg-teal-100" },
    { value: "bg-pink-100 text-pink-800", label: "Pink", preview: "bg-pink-100" },
  ]

  // Load data from localStorage
  useEffect(() => {
    const savedProjects = localStorage.getItem("timeTracker_projects")
    const savedEntries = localStorage.getItem("timeTracker_entries")

    if (savedProjects) {
      const projects = JSON.parse(savedProjects).map((project: any) => ({
        ...project,
        createdAt: project.createdAt ? new Date(project.createdAt) : new Date(),
      }))
      setProjects(projects)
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

  // Save projects to localStorage
  useEffect(() => {
    localStorage.setItem("timeTracker_projects", JSON.stringify(projects))
  }, [projects])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`
  }

  const getProjectStats = (projectId: string) => {
    const projectEntries = timeEntries.filter((entry) => entry.projectId === projectId)
    const totalTime = projectEntries.reduce((sum, entry) => sum + entry.duration, 0)
    const totalSessions = projectEntries.length

    // Get this week's time
    const weekStart = new Date()
    weekStart.setDate(weekStart.getDate() - weekStart.getDay())
    weekStart.setHours(0, 0, 0, 0)

    const thisWeekTime = projectEntries
      .filter((entry) => new Date(entry.startTime) >= weekStart)
      .reduce((sum, entry) => sum + entry.duration, 0)

    return { totalTime, totalSessions, thisWeekTime }
  }

  const addProject = () => {
    if (!newProject.name.trim()) return

    const project: Project = {
      id: Date.now().toString(),
      name: newProject.name,
      description: newProject.description,
      color: newProject.color || colorOptions[0].value,
      createdAt: new Date(),
    }

    setProjects((prev) => [...prev, project])
    setNewProject({ name: "", description: "", color: "" })
    setShowAddDialog(false)
  }

  const updateProject = () => {
    if (!editingProject) return

    setProjects((prev) => prev.map((p) => (p.id === editingProject.id ? editingProject : p)))
    setEditingProject(null)
  }

  const deleteProject = (projectId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId))
    // Note: In a real app, you might want to handle existing time entries
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-4xl font-bold text-amber-900 text-balance">Project Management</h1>
          <p className="text-amber-700 text-lg">Organize and track your projects</p>
        </div>

        {/* Add Project Button */}
        <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
          <DialogTrigger asChild>
            <Button className="bg-amber-600 hover:bg-amber-700">
              <Plus className="w-4 h-4 mr-2" />
              Add New Project
            </Button>
          </DialogTrigger>
          <DialogContent className="bg-white">
            <DialogHeader>
              <DialogTitle className="text-amber-900">Create New Project</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Project name"
                value={newProject.name}
                onChange={(e) => setNewProject({ ...newProject, name: e.target.value })}
                className="border-amber-200 focus:ring-amber-500"
              />
              <Input
                placeholder="Description (optional)"
                value={newProject.description}
                onChange={(e) => setNewProject({ ...newProject, description: e.target.value })}
                className="border-amber-200 focus:ring-amber-500"
              />
              <Select
                value={newProject.color}
                onValueChange={(value) => setNewProject({ ...newProject, color: value })}
              >
                <SelectTrigger className="border-amber-200 focus:ring-amber-500">
                  <SelectValue placeholder="Choose a color" />
                </SelectTrigger>
                <SelectContent>
                  {colorOptions.map((color) => (
                    <SelectItem key={color.value} value={color.value}>
                      <div className="flex items-center gap-2">
                        <div className={cn("w-4 h-4 rounded-full", color.preview)} />
                        {color.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex gap-2">
                <Button onClick={addProject} className="bg-amber-600 hover:bg-amber-700">
                  Create Project
                </Button>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            const stats = getProjectStats(project.id)
            return (
              <Card
                key={project.id}
                className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg hover:shadow-xl transition-shadow"
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <Folder className="w-5 h-5 text-amber-600" />
                      <CardTitle className="text-lg text-amber-900">{project.name}</CardTitle>
                    </div>
                    <Badge className={project.color}>{project.name.charAt(0).toUpperCase()}</Badge>
                  </div>
                  {project.description && <p className="text-sm text-amber-700">{project.description}</p>}
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Project Stats */}
                  <div className="grid grid-cols-2 gap-4 text-center">
                    <div className="bg-amber-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-amber-800">{formatTime(stats.totalTime)}</div>
                      <div className="text-xs text-amber-600">Total Time</div>
                    </div>
                    <div className="bg-amber-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-amber-800">{stats.totalSessions}</div>
                      <div className="text-xs text-amber-600">Sessions</div>
                    </div>
                  </div>

                  <div className="bg-emerald-50 rounded-lg p-3 text-center">
                    <div className="text-lg font-semibold text-emerald-800">{formatTime(stats.thisWeekTime)}</div>
                    <div className="text-xs text-emerald-600">This Week</div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex-1 border-amber-200 hover:bg-amber-50 bg-transparent"
                          onClick={() => setEditingProject(project)}
                        >
                          <Edit className="w-3 h-3 mr-1" />
                          Edit
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-white">
                        <DialogHeader>
                          <DialogTitle className="text-amber-900">Edit Project</DialogTitle>
                        </DialogHeader>
                        {editingProject && (
                          <div className="space-y-4">
                            <Input
                              placeholder="Project name"
                              value={editingProject.name}
                              onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                              className="border-amber-200 focus:ring-amber-500"
                            />
                            <Input
                              placeholder="Description (optional)"
                              value={editingProject.description || ""}
                              onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                              className="border-amber-200 focus:ring-amber-500"
                            />
                            <Select
                              value={editingProject.color}
                              onValueChange={(value) => setEditingProject({ ...editingProject, color: value })}
                            >
                              <SelectTrigger className="border-amber-200 focus:ring-amber-500">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {colorOptions.map((color) => (
                                  <SelectItem key={color.value} value={color.value}>
                                    <div className="flex items-center gap-2">
                                      <div className={cn("w-4 h-4 rounded-full", color.preview)} />
                                      {color.label}
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <div className="flex gap-2">
                              <Button onClick={updateProject} className="bg-amber-600 hover:bg-amber-700">
                                Save Changes
                              </Button>
                              <Button variant="outline" onClick={() => setEditingProject(null)}>
                                Cancel
                              </Button>
                            </div>
                          </div>
                        )}
                      </DialogContent>
                    </Dialog>
                    <Button
                      variant="outline"
                      size="sm"
                      className="border-rose-200 hover:bg-rose-50 text-rose-600 bg-transparent"
                      onClick={() => deleteProject(project.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        {projects.length === 0 && (
          <Card className="bg-white/80 backdrop-blur-sm border-amber-200 shadow-lg">
            <CardContent className="text-center py-12">
              <Folder className="w-16 h-16 text-amber-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-amber-900 mb-2">No Projects Yet</h3>
              <p className="text-amber-700 mb-4">Create your first project to start tracking time</p>
              <Button onClick={() => setShowAddDialog(true)} className="bg-amber-600 hover:bg-amber-700">
                <Plus className="w-4 h-4 mr-2" />
                Add Your First Project
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
