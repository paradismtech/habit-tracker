import { KeyboardAvoidingView, View } from 'react-native'
import {Button, Text, TextInput, useTheme} from 'react-native-paper'
import React, { useState } from 'react'
import {styles} from '../assets/styles/auth.styles'
import { useAuth } from '@/lib/authContext'
import { useRouter } from 'expo-router'

const auth = () => {
    const [isSignUp, setIsSignUp] = useState<boolean>(false);
    const [email, setEmail] =useState<string>("")
    const [password, setPassword] =useState<string>("")
    const [error, setError] = useState<string | null>("")
    const Theme = useTheme()
    const {signIn, signUp} = useAuth()
    const router = useRouter()

    const handleSwitchMode=() =>{
        setIsSignUp((prev) => !prev)
    }

    const handleAuth = async () => {
        if (!email || !password) {
          setError("Please fill in all fields.")
          return;
        }
        if (password.length < 8){
          setError("Password must not be less than 8 characters")
          return;
        }
        setError(null)
        if (isSignUp) {
          const error = await signUp(email, password)
          if (error) {
            setError(error)
            return
          }
        } else {
          const error = await signIn(email, password)
          if (error) {
            setError(error)
            return
          }

          router.replace("/")
        }
    }

  return (
    <KeyboardAvoidingView style={styles.container}>
        <View style={styles.content}>
            <Text style={styles.title} variant='headlineMedium'>{isSignUp? "Create Account" : "Welcome Back"}</Text>

            <TextInput
            label="Email" 
            autoCapitalize='none'
            keyboardType='email-address'
            placeholder='example@gmail.com'
            mode='outlined'
            style={styles.input}
            onChangeText={setEmail}
            />

            <TextInput
            label="Password" 
            autoCapitalize='none'
            secureTextEntry
            mode='outlined'
            style={styles.input}
            onChangeText={setPassword}
            />

            {error && (<Text style={{color: Theme.colors.error}}>{error}</Text>)}

            <Button mode='contained' style={styles.button}
            onPress={handleAuth}>{isSignUp? "Sign Up": "Sign In"}</Button>

            <Button mode='text' onPress={handleSwitchMode} style={styles.switchModeButton}>{isSignUp? "Already have an account? Sign In": "Dont have an account? SignUp"}</Button>
        </View>
    </KeyboardAvoidingView>
  )
}

export default auth
