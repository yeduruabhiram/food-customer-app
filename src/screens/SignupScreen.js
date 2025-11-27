import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { COLORS, SIZES } from '../constants/theme';

export default function SignupScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [password, setPassword] = useState('');

  const handleSignup = async () => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      
      // Save user data to Firestore
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        name,
        email,
        phone,
        address,
        createdAt: new Date(),
      });
      
      // Update display name in Firebase Auth
      const { updateProfile } = await import('firebase/auth');
      await updateProfile(userCredential.user, {
        displayName: name,
      });
      
      navigation.replace('Main');
    } catch (error) {
      alert(error.message);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Create Your Mentneo Account</Text>
      
      <View style={styles.formContainer}>
        <CustomInput placeholder="Full Name" value={name} onChangeText={setName} />
        <CustomInput placeholder="Email" value={email} onChangeText={setEmail} />
        <CustomInput placeholder="Phone Number" value={phone} onChangeText={setPhone} />
        <CustomInput placeholder="Address" value={address} onChangeText={setAddress} />
        <CustomInput placeholder="Password" value={password} onChangeText={setPassword} secureTextEntry />
        
        <CustomButton title="Create Account" onPress={handleSignup} style={styles.button} />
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
  title: {
    fontSize: SIZES.titleMedium,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: 40,
  },
  formContainer: {
    width: '100%',
  },
  button: {
    marginTop: 20,
  },
});
