import { View, StyleSheet } from 'react-native'
import React, { useState } from 'react'
import { Button, SegmentedButtons, TextInput, useTheme, Text } from 'react-native-paper'
import { useAuth } from '@/lib/authContext'
import { DATABASE_ID, HABITS_COLLECTION_ID, tablesDB } from '@/lib/appwrite'
import { ID } from 'react-native-appwrite'
import { useRouter } from 'expo-router'
import { SafeAreaView } from 'react-native-safe-area-context'

const addHabit = () => {
  const FREQUENCIES = ["daily", "weekly", "monthly"]
  type Frequency = (typeof FREQUENCIES)[number]

  const [title, setTitle] = useState<string>("")
  const [description, setDescription] = useState<string>("")
  const [frequency, setFrequency] = useState<string>("daily")
  const [error, setError] = useState<string>("")


  const {user} = useAuth()
  const router = useRouter();
  const Theme = useTheme()

  const handleSubmit = async () => {
    if (!user) return;

    try {
      await tablesDB.createRow({
        databaseId: DATABASE_ID,
        tableId: HABITS_COLLECTION_ID,
        rowId: ID.unique(),
        data: {
          user_id: user.$id,
          title,
          description,
          frequency,
          streak_count: 0,
          last_completed: new Date().toISOString(),
          created_at: new Date().toISOString(),
        }});
        router.back()
    } catch (error) {
      if (error instanceof Error) {
        setError(error.message)
        return
      }
      setError("There was an error creating the habit")
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <TextInput label="Title" mode='outlined' style={styles.input} onChangeText={setTitle}/>
      <TextInput label="Description" mode='outlined' style={styles.input} onChangeText={setDescription}/>
      <View>
        <SegmentedButtons 
        value={frequency}
        onValueChange={(value) => setFrequency(value as Frequency)}
        buttons={FREQUENCIES.map((freq) => ({
            value: freq,
            label: freq.charAt(0).toUpperCase()+ freq.slice(1)
          }))} style={styles.frequencyContainer}
        />
      </View>
      <Button mode='contained' disabled={!title || !description} onPress={handleSubmit}>Add Habit</Button>
      {error && (<Text style={{color: Theme.colors.error}}>{error}</Text>)}

    </SafeAreaView>
  )
}

export default addHabit

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f5f5f5",
    justifyContent: "center"
  },
  input:{
    marginBottom: 16,
    backgroundColor: "#f5f5f5",
    color: "black"
  },
  frequencyContainer:{
    marginBottom: 24
  }
})