import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { useStore } from '../store/useStore';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const setUser = useStore(state => state.setUser);

  const handleLogin = async () => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      
      // Fetch user data from Firestore
      const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));
      const userData = userDoc.exists() ? userDoc.data() : {};
      
      // Merge Firebase Auth user with Firestore data
      const fullUser = {
        ...userCredential.user,
        displayName: userData.name || userCredential.user.displayName,
        ...userData,
      };
      
      setUser(fullUser);
      navigation.replace('Main');
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.illustrationContainer}>
        <Text style={styles.emoji}>👨‍🍳</Text>
      </View>
      
      <Text style={styles.title}>Welcome Back to Mentneo</Text>
      <Text style={styles.subtitle}>Login to continue</Text>
      
      <View style={styles.formContainer}>
        <CustomInput
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
        />
        <CustomInput
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        
        <TouchableOpacity>
          <Text style={styles.forgotText}>Forgot Password?</Text>
        </TouchableOpacity>
        
        <CustomButton title="Login" onPress={handleLogin} style={styles.button} />
        
        <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
          <Text style={styles.signupText}>Don't have an account? Sign Up</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.socialContainer}>
        <Text style={styles.socialText}>Or continue with</Text>
        <View style={styles.socialIcons}>
          <View style={styles.socialIcon}><Text style={styles.iconText}>🍎</Text></View>
          <View style={styles.socialIcon}><Text style={styles.iconText}>G</Text></View>
          <View style={styles.socialIcon}><Text style={styles.iconText}>f</Text></View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: COLORS.white,
    padding: SIZES.padding,
    paddingTop: 80,
  },
  illustrationContainer: {
    width: 260,
    height: 260,
    alignSelf: 'center',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    ...SHADOWS.small,
  },
  emoji: {
    fontSize: 120,
  },
  title: {
    fontSize: SIZES.title,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: SIZES.text,
    color: COLORS.grey,
    textAlign: 'center',
    marginBottom: 40,
  },
  formContainer: {
    width: '100%',
  },
  forgotText: {
    color: COLORS.primary,
    fontSize: 32,
    textAlign: 'right',
    marginBottom: 30,
  },
  button: {
    marginTop: 10,
  },
  signupText: {
    color: COLORS.grey,
    fontSize: 32,
    textAlign: 'center',
    marginTop: 20,
  },
  socialContainer: {
    marginTop: 40,
    alignItems: 'center',
  },
  socialText: {
    color: COLORS.grey,
    fontSize: 30,
    marginBottom: 20,
  },
  socialIcons: {
    flexDirection: 'row',
    gap: 20,
  },
  socialIcon: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconText: {
    fontSize: 40,
    fontWeight: 'bold',
  },
});
