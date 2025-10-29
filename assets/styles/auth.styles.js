import {StyleSheet} from "react-native"
import {useFonts, Poppins_400Regular} from "@expo-google-fonts/dev"

export const styles = StyleSheet.create({
    container:{
        flex: 1,
        backgroundColor:"#f5f5f5"
    },
    content:{
        flex: 1,
        padding: 16,
        justifyContent:"center"
    },
    title:{
        textAlign:"center",
        marginBottom:24,
        fontWeight:500,
    },
    input:{
        marginBottom: 16
    },
    button:{
        marginTop: 8
    },

    switchModeButton:{
        marginTop: 16
    }
})