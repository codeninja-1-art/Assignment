import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

export default function Home({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Welcome to My App</Text>

      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('SignIn')}
      >
        <Text style={styles.buttonText}>Sign In</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.button, { backgroundColor: '#28a745' }]}
        onPress={() => navigation.navigate('Signup')}
      >
        <Text style={styles.buttonText}>Sign Up</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex:1,
    justifyContent:'center',
    alignItems:'center',
    backgroundColor:'#FCFBFA',
    padding:20
  },
  title:{
    fontSize:28,
    fontWeight:'bold',
    marginBottom:40
  },
  button:{
    width:'80%',
    padding:15,
    backgroundColor:'#4287f5',
    borderRadius:10,
    alignItems:'center',
    marginBottom:15
  },
  buttonText:{
    color:'white',
    fontSize:18,
    fontWeight:'bold'
  }
});
