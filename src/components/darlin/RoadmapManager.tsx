
"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { CalendarDays, ListChecks, ClipboardSignature, PlusCircle, Edit, Trash2, Bell, BellOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from '@/components/ui/textarea';
import type { RoadmapItemType } from '@/types/roadmap';
import { RoadmapItemForm } from './RoadmapItemForm';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils'; // Import cn utility

// Ensuring the default roadmap is in chronological order from 7 AM until wind-down/sleep using explicit AM/PM.
const defaultRoadmap: RoadmapItemType[] = [
  { id: "1", time: "7:00 AM - 7:30 AM", activity: "Wake up + Morning Refresh (stretch/wash)", priority: "High", notify: true, notifyLeadTime: 10 },
  { id: "2", time: "7:30 AM - 8:30 AM", activity: "Project Sprint 1 (deep work, fresh mind)", priority: "High", notify: true, notifyLeadTime: 10 },
  { id: "3", time: "8:30 AM - 9:00 AM", activity: "Breakfast + Chill (news, music, quick scroll)", priority: "Medium", notify: false, notifyLeadTime: 5 },
  { id: "4", time: "9:00 AM - 11:00 AM", activity: "Project Sprint 2 (continue/build core)", priority: "High", notify: true, notifyLeadTime: 10 },
  { id: "5", time: "11:00 AM - 11:30 AM", activity: "Break + Reflection (walk/stretch/notes)", priority: "Low", notify: false, notifyLeadTime: 5 },
  { id: "6", time: "11:30 AM - 1:00 PM", activity: "Feature/Debug Session", priority: "High", notify: true, notifyLeadTime: 10 }, // Crosses noon
  { id: "7", time: "1:00 PM - 2:00 PM", activity: "Lunch + Disconnect", priority: "Medium", notify: false, notifyLeadTime: 5 },
  { id: "8", time: "2:00 PM - 4:00 PM", activity: "Research / Skill Sharpening (new tech, docs)", priority: "High", notify: true, notifyLeadTime: 10 },
  { id: "9", time: "4:00 PM - 4:30 PM", activity: "Tea Break + Music Walk / Powernap", priority: "Low", notify: false, notifyLeadTime: 5 },
  { id: "10", time: "4:30 PM - 6:30 PM", activity: "Project Sprint 3 (UI polish, edge fixes, testing)", priority: "High", notify: true, notifyLeadTime: 10 },
  { id: "11", time: "6:30 PM - 7:30 PM", activity: "Workout / Outdoor Refresh", priority: "Medium", notify: false, notifyLeadTime: 5 },
  { id: "12", time: "7:30 PM - 8:30 PM", activity: "Dinner + Chill", priority: "Low", notify: false, notifyLeadTime: 5 },
  { id: "13", time: "8:30 PM - 10:30 PM", activity: "Documentation / Review / Git Updates", priority: "High", notify: true, notifyLeadTime: 10 },
  { id: "14", time: "10:30 PM - 11:30 PM", activity: "Light Learning / Planning Tomorrow", priority: "Medium", notify: false, notifyLeadTime: 5 },
  { id: "15", time: "11:30 PM - 12:00 AM", activity: "Wind Down (lofi, journaling, silence)", priority: "High", notify: true, notifyLeadTime: 10 }, // Explicitly 11:30 PM to Midnight
];


const LOCAL_STORAGE_KEY = 'darlinRoadmap';
const OBSIDIAN_NOTES_KEY = 'darlinObsidianNotes';

const parseStartTime = (timeRange: string): Date | null => {
  const rangeRegex = /^(\d{1,2}:\d{2}(\s*(?:AM|PM))?)\s*-\s*(\d{1,2}:\d{2}(\s*(?:AM|PM))?)$/i;
  const rangeMatch = timeRange.match(rangeRegex);
  if (!rangeMatch) {
    return null;
  }

  const startTimeString = rangeMatch[1]; 

  const timePartsRegex = /(\d{1,2}):(\d{2})(\s*(AM|PM))?/i;
  const timePartMatch = startTimeString.match(timePartsRegex);
  if (!timePartMatch) return null;

  let hours = parseInt(timePartMatch[1], 10);
  const minutes = parseInt(timePartMatch[2], 10);
  const period = timePartMatch[4]?.toUpperCase();

  if (isNaN(hours) || isNaN(minutes)) return null;
  if (minutes < 0 || minutes > 59) return null;

  if (period) { 
    if (hours < 1 || hours > 12) return null; 
    if (hours === 12) { 
      hours = (period === "AM") ? 0 : 12;
    } else if (period === "PM") {
      hours += 12;
    }
  } else { 
    if (hours < 0 || hours > 23) return null; 
  }
  
  const today = new Date();
  today.setHours(hours, minutes, 0, 0);
  return today;
};


export function RoadmapManager() {
  const [roadmap, setRoadmap] = useState<RoadmapItemType[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [editingItem, setEditingItem] = useState<RoadmapItemType | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [obsidianNotes, setObsidianNotes] = useState<string>('');
  const { toast } = useToast();
  
  const notificationTimeoutsRef = useRef<NodeJS.Timeout[]>([]);
  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');

  useEffect(() => {
    setIsMounted(true);
    const storedRoadmap = localStorage.getItem(LOCAL_STORAGE_KEY);
    let initialRoadmap = defaultRoadmap;
    if (storedRoadmap) {
      try {
        const parsedRoadmap: RoadmapItemType[] = JSON.parse(storedRoadmap);
        // Ensure existing items have notifyLeadTime if they are from an older version
        initialRoadmap = parsedRoadmap.map(item => ({
            ...item,
            notifyLeadTime: item.notifyLeadTime === undefined ? 10 : item.notifyLeadTime, // Default to 10 if undefined
            notify: item.notify === undefined ? true : item.notify // Default to true if undefined
        }));

      } catch (e) {
        console.error("Failed to parse roadmap from local storage", e);
        initialRoadmap = defaultRoadmap;
      }
    }
    setRoadmap(initialRoadmap.sort((a, b) => (parseStartTime(a.time)?.getTime() || 0) - (parseStartTime(b.time)?.getTime() || 0)));

    const storedNotes = localStorage.getItem(OBSIDIAN_NOTES_KEY);
    if (storedNotes) {
      setObsidianNotes(storedNotes);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); 

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(roadmap));
    }
  }, [roadmap, isMounted]);

  useEffect(() => {
    if (isMounted) {
      localStorage.setItem(OBSIDIAN_NOTES_KEY, obsidianNotes);
    }
  }, [obsidianNotes, isMounted]);

   useEffect(() => {
    if (!isMounted || typeof window === 'undefined' || !('Notification' in window)) {
      return;
    }

    setNotificationPermission(Notification.permission); 

    if (Notification.permission === 'default') {
      Notification.requestPermission().then(permission => {
        setNotificationPermission(permission); 
        if (permission === 'granted') {
          toast({ title: "Notifications Enabled!", description: "You'll now receive reminders." });
        } else if (permission === 'denied') {
          toast({ title: "Notifications Denied", description: "You won't receive reminders.", variant: "destructive" });
        }
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isMounted]);

  const scheduleNotificationForItem = useCallback((item: RoadmapItemType): NodeJS.Timeout | null => {
    const startTime = parseStartTime(item.time);
    if (!startTime) return null;

    const leadTimeMs = (item.notifyLeadTime || 0) * 60 * 1000; // Default to 0 if undefined
    const notificationTime = new Date(startTime.getTime() - leadTimeMs);
    const now = new Date();

    if (notificationTime > now) {
      const delay = notificationTime.getTime() - now.getTime();
      const timeoutId = setTimeout(() => {
        const notificationTitle = "Upcoming: " + item.activity;
        // Robustly get start time part of the string
        const startTimeStringMatch = item.time.match(/^(\d{1,2}:\d{2}(\s*(?:AM|PM))?)/i);
        const startTimeString = startTimeStringMatch ? startTimeStringMatch[0] : item.time.split('-')[0]?.trim();
        const notificationBody = "Starts at " + startTimeString + ". Priority: " + item.priority;
        try {
          new Notification(notificationTitle, {
            body: notificationBody,
            icon: '/icon-192x192.png' // Using an existing PWA icon
          });
        } catch (e) {
          console.error("Error displaying notification:", e);
        }
      }, delay);
      return timeoutId;
    }
    return null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!isMounted || typeof window === 'undefined' || !('Notification' in window)) {
      return;
    }

    notificationTimeoutsRef.current.forEach(clearTimeout);
    notificationTimeoutsRef.current = [];

    if (notificationPermission === 'granted') {
      const newTimeouts: NodeJS.Timeout[] = [];
      roadmap.forEach(item => {
        if (item.notify) { 
          const timeoutId = scheduleNotificationForItem(item);
          if (timeoutId) {
            newTimeouts.push(timeoutId);
          }
        }
      });
      notificationTimeoutsRef.current = newTimeouts;
    }

    return () => {
      notificationTimeoutsRef.current.forEach(clearTimeout);
      notificationTimeoutsRef.current = [];
    };
  }, [roadmap, notificationPermission, isMounted, scheduleNotificationForItem]);


  const handleAddItem = (item: RoadmapItemType) => {
    setRoadmap(prev => [...prev, item].sort((a,b) => (parseStartTime(a.time)?.getTime() || 0) - (parseStartTime(b.time)?.getTime() || 0) ));
    setIsFormOpen(false);
    toast({ title: "Item Added", description: `${item.activity} added to your roadmap.` });
  };

  const handleEditItem = (updatedItem: RoadmapItemType) => {
    setRoadmap(prev => prev.map(item => item.id === updatedItem.id ? updatedItem : item).sort((a,b) => (parseStartTime(a.time)?.getTime() || 0) - (parseStartTime(b.time)?.getTime() || 0) ));
    setEditingItem(null);
    setIsFormOpen(false);
    toast({ title: "Item Updated", description: `${updatedItem.activity} updated.` });
  };

  const handleDeleteItem = (id: string) => {
    const itemToDelete = roadmap.find(item => item.id === id);
    setRoadmap(prev => prev.filter(item => item.id !== id));
    toast({ title: "Item Deleted", description: `${itemToDelete?.activity} removed from your roadmap.`, variant: "destructive" });
  };
  
  const handleToggleNotify = (id: string, checked: boolean) => {
    setRoadmap(prev => prev.map(item => item.id === id ? { ...item, notify: checked } : item));
  };

  const handleLeadTimeChange = (id: string, value: string) => {
    const leadTime = parseInt(value, 10);
    if (!isNaN(leadTime) && leadTime >=0) {
      setRoadmap(prev => prev.map(item => item.id === id ? { ...item, notifyLeadTime: leadTime } : item));
    }
  };

  const openEditForm = (item: RoadmapItemType) => {
    setEditingItem(item);
    setIsFormOpen(true);
  };
  
  const openAddForm = () => {
    setEditingItem(null);
    setIsFormOpen(true);
  }

  const generateObsidianLog = () => {
    let log = `# Daily Log - ${new Date().toLocaleDateString()}\n\n`;
    log += `## Roadmap\n`;
    roadmap.forEach(item => {
      log += `- [ ] ${item.time}: ${item.activity} (Priority: ${item.priority})\n`;
    });
    log += `\n## Notes & Improvements\n`;
    log += `${obsidianNotes}\n`;
    
    navigator.clipboard.writeText(log).then(() => {
      toast({ title: "Log Copied!", description: "Markdown log copied to clipboard. Paste it into Obsidian." });
    }).catch(err => {
      toast({ title: "Copy Failed", description: "Could not copy log to clipboard.", variant: "destructive" });
      console.error('Failed to copy log: ', err);
    });
  };

  if (!isMounted) {
    return (
      <Card className={cn("card-neumorphic")}>
        <CardHeader>
          <CardTitle>Loading Roadmap...</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">Please wait while we prepare your day...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className={cn("card-neumorphic")}>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center">
              <CalendarDays className="h-6 w-6 mr-2 text-primary" />
              Daily Roadmap
            </CardTitle>
            <Button onClick={openAddForm} size="sm">
              <PlusCircle className="mr-2 h-4 w-4" /> Add Item
            </Button>
          </div>
          <CardDescription>
            Your customizable plan for today. Click on items to edit or manage notifications.
            {notificationPermission === 'denied' && (
              <span className="block text-destructive text-xs mt-1">Notifications are disabled. Please enable them in your browser settings to receive reminders.</span>
            )}
             {notificationPermission === 'default' && (
              <span className="block text-muted-foreground text-xs mt-1">Allow notifications to get reminders for your tasks.</span>
            )}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[180px]">Time</TableHead>
                  <TableHead>Activity</TableHead>
                  <TableHead className="w-[100px]">Priority</TableHead>
                  <TableHead className="w-[180px] text-center">Notify</TableHead>
                  <TableHead className="w-[100px] text-center">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roadmap.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.time}</TableCell>
                    <TableCell>{item.activity}</TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 text-xs rounded-full ${
                        item.priority === "High" ? "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300" :
                        item.priority === "Medium" ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/50 dark:text-yellow-300" :
                        "bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300"
                      }`}>
                        {item.priority}
                      </span>
                    </TableCell>
                    <TableCell className="text-center space-y-1">
                        <div className="flex items-center justify-center space-x-2">
                           <Switch
                            id={`notify-${item.id}`}
                            checked={item.notify}
                            onCheckedChange={(checked) => handleToggleNotify(item.id, checked)}
                            aria-label={`Toggle notification for ${item.activity}`}
                            disabled={notificationPermission !== 'granted'}
                          />
                          <Label htmlFor={`notify-${item.id}`} className="cursor-pointer">
                            {item.notify && notificationPermission === 'granted' ? <Bell className="h-4 w-4 text-accent" /> : <BellOff className="h-4 w-4 text-muted-foreground" />}
                          </Label>
                        </div>
                         {item.notify && notificationPermission === 'granted' && (
                           <Input
                            type="number"
                            min="0"
                            value={item.notifyLeadTime}
                            onChange={(e) => handleLeadTimeChange(item.id, e.target.value)}
                            className="h-8 w-20 text-xs mx-auto mt-1"
                            aria-label="Notification lead time in minutes"
                           />
                         )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Button variant="ghost" size="icon" onClick={() => openEditForm(item)} className="mr-1">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteItem(item.id)} className="text-destructive hover:text-destructive/90">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          {roadmap.length === 0 && <p className="text-center text-muted-foreground mt-4">Your roadmap is empty. Add some items to get started!</p>}
        </CardContent>
      </Card>

      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingItem ? 'Edit Roadmap Item' : 'Add New Roadmap Item'}</DialogTitle>
            <DialogDescription>
              {editingItem ? 'Update the details for this activity.' : 'Fill in the details for your new activity.'}
            </DialogDescription>
          </DialogHeader>
          <RoadmapItemForm
            onSubmit={editingItem ? handleEditItem : handleAddItem}
            onCancel={() => { setIsFormOpen(false); setEditingItem(null); }}
            initialData={editingItem}
          />
        </DialogContent>
      </Dialog>

      <Card className={cn("mt-8 card-neumorphic")}>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ClipboardSignature className="h-6 w-6 mr-2 text-primary" />
            Log to Obsidian
          </CardTitle>
          <CardDescription>
            Jot down your thoughts, achievements, and improvements for the day. Then, copy the generated log to Obsidian.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Label htmlFor="obsidianNotes">Notes & Improvements:</Label>
          <Textarea
            id="obsidianNotes"
            value={obsidianNotes}
            onChange={(e) => setObsidianNotes(e.target.value)}
            placeholder="What went well? What could be improved? Any new ideas?"
            className="mt-1 min-h-[100px]"
          />
          <Button onClick={generateObsidianLog} className="mt-4">
            <ListChecks className="mr-2 h-4 w-4" /> Generate & Copy Log
          </Button>
        </CardContent>
      </Card>
    </>
  );
}

