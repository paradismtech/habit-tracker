import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from "expo-router";

export default function RootLayout() {
  return(
  <Tabs screenOptions={{
    headerShown: false,
    tabBarStyle: {
      backgroundColor: "#f5f5f5",
      borderTopWidth: 0,
      elevation: 0,
      shadowOpacity: 0,
    },
    tabBarActiveTintColor: "#6200ee",
    tabBarInactiveTintColor: "#666666",
  }}>
    <Tabs.Screen name="index" options={{title: "Today's habits", 
    tabBarIcon: ({color, focused, size}) => {
        return focused? (
        <Ionicons name="calendar" size={size} color={color}/>)  : (
        <Ionicons name="calendar-outline" size={size} color={color} />)
        }}}/>

    <Tabs.Screen name="addHabit" options={{title: "Add Habit", 
    tabBarIcon: ({color, focused, size}) => {
        return focused? (
          <Ionicons name="add-circle" size={size} color={color}/>)  : (
          <Ionicons name="add-circle-outline" size={size} color={color} />)
        }}}/>

    <Tabs.Screen name="streaks" options={{title: "Streaks", 
    tabBarIcon: ({color, focused, size}) => {
        return focused? (
        <Ionicons name="bar-chart" size={size} color={color}/>)  : (
        <Ionicons name="bar-chart-outline" size={size} color={color} />)
        }}}/>
    
    <Tabs.Screen name="settings" options={{title: "Settings", 
    tabBarIcon: ({color, focused, size}) =>{
        return focused? (
        <Ionicons name="settings" size={size} color={color} />) :(
        <Ionicons name="settings-outline" size={size} color={color} />)
        }}}/>
  </Tabs>
  )
}