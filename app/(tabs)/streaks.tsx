import { View } from 'react-native'
import React, { useEffect, useState } from 'react'
import { DATABASE_ID, HABITS_COLLECTION_ID, COMPLETIONS_COLLECTION_ID, tablesDB } from '@/lib/appwrite'
import { Habits, HabitCompleton } from '@/types/database.type'
import { Query } from 'react-native-appwrite'
import { useAuth } from '@/lib/authContext'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Card, Text } from 'react-native-paper'
import {styles} from '@/assets/styles/streaks.style'
import { Link } from 'expo-router'
import { ScrollView } from 'react-native-gesture-handler'


const streaks = () => {
    const { user} = useAuth()
    const [habits, setHabits]= useState<Habits[]>([])
    const [completedHabits, setCompletedHabits]= useState<HabitCompleton[]>([])

  useEffect(() => {
        if (user) { 
          fetchHabits()
          fetchCompletions()
        }
    }, [user])

    const fetchHabits = async () => {
      try {
        const response = await tablesDB.listRows<Habits>({
          databaseId: DATABASE_ID,
          tableId: HABITS_COLLECTION_ID,
          queries: [Query.equal("user_id", user?.$id ?? "")],
        });
        setHabits(response.rows);
        console.log(response.rows);
      } catch (error) {
        console.error("❌ Failed to fetch habits:", error);
        console.error(error); 
      }
      };
    
      const fetchCompletions = async () => {
      try {
        const response = await tablesDB.listRows<HabitCompleton>({
          databaseId: DATABASE_ID,
          tableId: COMPLETIONS_COLLECTION_ID,
          queries: [Query.equal("user_id", user?.$id ?? "")],
        });
        const completions = response.rows
        setCompletedHabits(completions)
        console.log(response.rows);
      } catch (error) {
        console.error("❌ Failed to fetch habits:", error);
        console.error(error); 
      }
    };

    interface StreakData {
      streak: number;
      bestStreak: number
      total: number
    }

    const getStreakData = (habitId: string): StreakData => {
      const HabitCompletons = completedHabits.filter(
        (c) => c.habit_id === habitId).sort((a,b) => new Date(a.completed_at).getTime() - new Date(b.completed_at).getTime())

        if (HabitCompletons.length === 0) {
          return {
            streak: 0,
            bestStreak: 0,
            total: 0
          }
        }

        let streak = 0
        let bestStreak = 0
        let total = HabitCompletons.length

        let lastDate: Date | null = null
        let currentStreak = 0

        HabitCompletons.forEach((c) => {
          const date = new Date(c.completed_at)

          if (lastDate) {
            const diff = (date.getTime() - lastDate.getTime())/(1000 * 60 * 60 * 24)

            if (diff <= 1.5) {
              currentStreak += 1
            } else{currentStreak = 1}
          } else{
            currentStreak = 1
          }
          if (currentStreak > bestStreak) bestStreak = currentStreak
          streak = currentStreak
          lastDate = date
        })

        return {streak, bestStreak, total}
    }

    const habitStreaks = habits.map((habit) => {
      const {streak, bestStreak, total} = getStreakData(habit.$id)
      return {habit, bestStreak, streak, total}
    })

    const rankedHabits = habitStreaks.sort((a,b) =>
      b.bestStreak - a.bestStreak
    )

    const badgeStyles = [styles.badge1, styles.badge2, styles.badge3]
  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Habit Streaks</Text>

      {rankedHabits.length > 0 &&(
        <View style={styles.rankingContainer}>
          <Text style={styles.rankingTitle}>🎖️ Top Habits</Text>
          {rankedHabits.slice(0,3).map((item, key) => (
            <View key={key} style={styles.rankingRow}>
              <View style={[styles.rankingBadge, badgeStyles[key]]}>
                <Text style={styles.rankingBadgeText}>{key + 1}</Text>
              </View>
              <Text style={styles.rankingHabit}>{item.habit.title}</Text>
              <Text style={styles.rankingStreak}>{item.bestStreak}</Text>
            </View>
          ))}
        </View>
      )}
      {habits.length === 0 ? (
        <View>
          <Text>No habits yet. <Link href={"/(tabs)/addHabit"} style={{color: "#7c4dff"}}>Add your first habit</Link></Text></View>
      ) : (
          <ScrollView showsVerticalScrollIndicator={false}  style={styles.container}>
        {rankedHabits.map(({habit, streak, bestStreak,total}, key) =>
          
        <Card key={key} style={[styles.card, key === 0 && styles.firstCard]}>
          <Card.Content>
            <Text variant='titleMedium' style={styles.habitTitle}>{habit.title}</Text>
            <Text style={styles.habitDescription}>{habit.description}</Text>
            <View style={styles.statsRow}>
              <View style={styles.statBadge}>
                <Text style={styles.statBadgeText}>🔥 {streak}</Text>
                <Text style={styles.statLabel}>Current</Text>
              </View>
              <View style={styles.statBadgeGold}>
                <Text style={styles.statBadgeText}>🏆 {bestStreak}</Text>
                <Text style={styles.statLabel}>Best</Text>
              </View>
              <View style={styles.statBadgeGreen}>
                <Text style={styles.statBadgeText}>✅ {total}</Text>
                <Text style={styles.statLabel}>Total</Text>
              </View>
            </View>
          </Card.Content>
        </Card>
         )}
      </ScrollView>
  )}
    </SafeAreaView>
  )
}

export default streaks