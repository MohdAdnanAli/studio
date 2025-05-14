export type RoadmapItemPriority = "High" | "Medium" | "Low";

export interface RoadmapItemType {
  id: string;
  time: string;
  activity: string;
  priority: RoadmapItemPriority;
  notify: boolean;
  notifyLeadTime: number; // in minutes
}
