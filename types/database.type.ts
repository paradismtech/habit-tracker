import { Models } from "react-native-appwrite";

// Your custom interface for Habits
export interface Habits extends Models.Row {
  user_id: string;
  title: string;
  description: string;
  frequency: string;
  streak_count: number;
  last_completed: string; // ISO string
  created_at: string; // ISO string
}

export interface HabitCompleton extends Models.Row {
  habit_id: string
  user_id: string;
  completed_at: string
}