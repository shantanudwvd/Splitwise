import type React from "react"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useExpenses } from "@/components/expense-provider"
import { CheckIcon } from "@/components/icons"

const groupIcons = ["🏠", "✈️", "🍕", "🎬", "💼", "🎉", "🛒", "🚗"]
const groupColors = ["#10B981", "#F59E0B", "#6366F1", "#EC4899", "#3B82F6", "#8B5CF6", "#EF4444", "#06B6D4"]

interface CreateGroupDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function CreateGroupDialog({ open, onOpenChange }: CreateGroupDialogProps) {
  const { addGroup, friends, currentUser } = useExpenses()
  const [name, setName] = useState("")
  const [selectedIcon, setSelectedIcon] = useState(groupIcons[0])
  const [selectedColor, setSelectedColor] = useState(groupColors[0])
  const [selectedMembers, setSelectedMembers] = useState<string[]>([])

  const toggleMember = (friendId: string) => {
    setSelectedMembers((prev) => (prev.includes(friendId) ? prev.filter((id) => id !== friendId) : [...prev, friendId]))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return

    const newGroup = {
      id: `group-${Date.now()}`,
      name: name.trim(),
      members: currentUser ? [currentUser.id, ...selectedMembers] : selectedMembers,
      color: selectedColor,
      icon: selectedIcon,
      createdAt: new Date().toISOString().split("T")[0],
    }

    addGroup(newGroup)
    onOpenChange(false)
    setName("")
    setSelectedMembers([])
    setSelectedIcon(groupIcons[0])
    setSelectedColor(groupColors[0])
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create New Group</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Group Name */}
          <div className="space-y-2">
            <Label htmlFor="name">Group Name</Label>
            <Input
              id="name"
              placeholder="e.g., Apartment, Trip to Paris"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Icon Selection */}
          <div className="space-y-2">
            <Label>Icon</Label>
            <div className="flex flex-wrap gap-2">
              {groupIcons.map((icon) => (
                <button
                  key={icon}
                  type="button"
                  onClick={() => setSelectedIcon(icon)}
                  className={`w-10 h-10 rounded-lg flex items-center justify-center text-lg transition-all ${
                    selectedIcon === icon ? "bg-emerald-500/20 ring-2 ring-emerald-500" : "bg-muted hover:bg-muted/80"
                  }`}
                >
                  {icon}
                </button>
              ))}
            </div>
          </div>

          {/* Color Selection */}
          <div className="space-y-2">
            <Label>Color</Label>
            <div className="flex flex-wrap gap-2">
              {groupColors.map((color) => (
                <button
                  key={color}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  className={`w-8 h-8 rounded-full transition-all ${
                    selectedColor === color ? "ring-2 ring-offset-2 ring-foreground" : ""
                  }`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>

          {/* Member Selection */}
          <div className="space-y-2">
            <Label>Add Members</Label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {friends.map((friend) => (
                <button
                  key={friend.id}
                  type="button"
                  onClick={() => toggleMember(friend.id)}
                  className={`w-full flex items-center gap-3 p-3 rounded-lg transition-colors ${
                    selectedMembers.includes(friend.id) ? "bg-emerald-500/10" : "bg-muted/50 hover:bg-muted"
                  }`}
                >
                  <img src={friend.avatar || "/placeholder.svg"} alt={friend.name} className="w-8 h-8 rounded-full" />
                  <span className="flex-1 text-left font-medium text-foreground">{friend.name}</span>
                  {selectedMembers.includes(friend.id) && (
                    <div className="w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center">
                      <CheckIcon className="w-3 h-3 text-white" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              type="button"
              variant="outline"
              className="flex-1 bg-transparent"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white"
              disabled={!name.trim()}
            >
              Create Group
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
