import { ScrollView, View } from "react-native";
import { styles } from "@/assets/styles/home.styles";
import { Button, Surface, Text } from "react-native-paper";
import { useAuth } from "@/lib/authContext";
import { client, COMPLETIONS_COLLECTION_ID, DATABASE_ID, HABITS_COLLECTION_ID, RealtimeResponse, tablesDB } from "@/lib/appwrite";
import { ID, Query } from "react-native-appwrite";
import { useEffect, useRef, useState } from "react";
import { HabitCompleton, Habits } from "@/types/database.type";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Swipeable } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Index() {
  const {signOut, user} = useAuth()
  const [habits, setHabits]= useState<Habits[]>([])
  const [completedHabits, setCompletedHabits]= useState<HabitCompleton[]>([])
  const swipableRefs = useRef<{[key: string] : Swipeable | null}>({})


  useEffect(() => {
      if (user) {
        const habitsChannel = `databases.${DATABASE_ID}.collections.${HABITS_COLLECTION_ID}.documents`
        const habitSubscription = client.subscribe(habitsChannel, (response: RealtimeResponse) => {
        const events = response.events;

        if (
          events.some((e) => e.includes(".create")) ||
          events.some((e) => e.includes(".update")) ||
          events.some((e) => e.includes(".delete"))
        ) {
          console.log("🔄 Habit data changed, fetching habits...");
          fetchHabits();
          fetchTodayCompletion()
        }
        });

        const completionsChannel = `databases.${DATABASE_ID}.collections.${COMPLETIONS_COLLECTION_ID}.documents`
          const completionsSubscription = client.subscribe(completionsChannel, (response: RealtimeResponse) => {
          const events = response.events;

          if (events.some((e) => e.includes(".create"))) {
            console.log("🔄 Habit data changed, fetching habits...");
            fetchTodayCompletion()
          }
        });

        fetchHabits()
        fetchTodayCompletion()

        return () => {
            habitSubscription()
            completionsSubscription()
        }

      }
  }, [user])


  const isHabitCompleted = (habitId: string) => completedHabits.some((c) => c.habit_id === habitId);

  const renderRightActions = (habit_id: string) => (
    <View style={styles.swipeActionRight}>{isHabitCompleted(habit_id)? <Text style={{color: "#fff"}}>Completed!</Text>:<Ionicons 
      name="checkmark-circle-outline" 
      size={32} 
      color={"#fff"}
      />}

    </View>
  )
  const renderLeftActions = () => (
    <View style={styles.swipeActionLeft}>
      <Ionicons 
      name="trash-outline" 
      size={32} 
      color={"#fff"}
      />
    </View>
  )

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

  const fetchTodayCompletion = async () => {
  try {
    const today = new Date()
    today.setHours(0,0,0,0)
    const response = await tablesDB.listRows<HabitCompleton>({
      databaseId: DATABASE_ID,
      tableId: COMPLETIONS_COLLECTION_ID,
      queries: [Query.equal("user_id", user?.$id ?? ""), Query.greaterThanEqual("completed_at", today.toISOString())],
    });
    const completions = response.rows
    setCompletedHabits(completions)
    console.log(response.rows);
  } catch (error) {
    console.error("❌ Failed to fetch habits:", error);
    console.error(error); 
  }
  };

  const handleDeleteHabit = async (id: string) => {
    try {
      await tablesDB.deleteRow({
        databaseId: DATABASE_ID,
        tableId: HABITS_COLLECTION_ID,
        rowId: id,
      })
    } catch (error) {
      console.error(error);
    }
  }

  const handleCompletedHabit = async (id: string) => {
    if (!user || completedHabits.some(c => c.habit_id === id)) return;
    try {
      const currentDate = new Date().toISOString()
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: COMPLETIONS_COLLECTION_ID,
        rowId: ID.unique(),
        data: {
          habit_id: id,
          user_id: user.$id,
          completed_at: currentDate
        }
      })

      const habit = habits?.find((h) => h.$id === id);
      if (!habit) return;

      await tablesDB.updateRow({
        databaseId: DATABASE_ID,
        tableId: HABITS_COLLECTION_ID,
        rowId: id,
        data: {
          streak_count: habit.streak_count + 1,
          last_completed: currentDate
        }
      })
    } catch (error) {
      console.error("UPDATE ERROR", error);
    }
  }


  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text variant="headlineSmall" style={styles.title}> Today's Habits</Text>
        <Button mode="text" onPress={signOut} icon={"logout"}>sign out</Button>
      </View>
      <ScrollView showsVerticalScrollIndicator={false}>
      {habits?.length === 0 ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>No habits yet. Add your first habit</Text>
        </View>
      ): (
        habits?.map((habit, key) => (
          <Swipeable ref={(ref) => {
            swipableRefs.current[habit.$id] = ref
          }}
          key={key}
          overshootLeft={false}
          overshootRight={false}
          renderLeftActions={renderLeftActions}
          renderRightActions={() => renderRightActions(habit.$id)}
          onSwipeableOpen={(direction) => {
            if (direction === "left"){
              handleDeleteHabit(habit.$id)
            } else if (direction === "right") {
              handleCompletedHabit(habit.$id)
            }
            swipableRefs.current[habit.$id] ?.close()
          }}
          >

            <Surface style={[styles.card, isHabitCompleted(habit.$id) && styles.cardCompleted]} elevation={0}>
              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{habit.title}</Text>
                <Text style={styles.cardDescription}>{habit.description}</Text>
                <View style={styles.cardFooter}>
                  <View style={styles.streakBadge}>
                    <Ionicons name="flame" size={22} color={"#ff9800"}/>
                    <Text style={styles.streakText}>{habit.streak_count} day streak</Text>
                  </View>
                <View style={styles.frequencyBadge}>
                  <Text style={styles.frequencyText}>{habit.frequency.charAt(0).toUpperCase() + habit.frequency.slice(1)}</Text>
                </View>
              </View>
            </View>
          </Surface>
        </Swipeable>
        ))
      )}
      </ScrollView>
    </SafeAreaView>
  );

}
