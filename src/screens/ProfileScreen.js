import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function ProfileScreen({ navigation }) {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, []);

  const fetchUserData = async () => {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) {
        setLoading(false);
        return;
      }

      const userDoc = await getDoc(doc(db, 'users', userId));
      if (userDoc.exists()) {
        setUserData(userDoc.data());
      }
      setLoading(false);
    } catch (error) {
      console.error('Error fetching user data:', error);
      setLoading(false);
    }
  };

  const handleMenuPress = (menuId) => {
    switch (menuId) {
      case 1: // Edit Profile
        navigation.navigate('EditProfile', { userData });
        break;
      case 2: // Orders History
        navigation.navigate('MyOrders');
        break;
      case 3: // Payments
        Alert.alert('Payments', 'Payment methods and history coming soon!');
        break;
      case 4: // Support
        Alert.alert(
          'Support',
          'Need help?\n\nEmail: support@mentneo.com\nPhone: +91 123 456 7890',
          [{ text: 'OK' }]
        );
        break;
      case 5: // Settings
        Alert.alert('Settings', 'Settings page coming soon!');
        break;
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              navigation.replace('Login');
            } catch (error) {
              alert(error.message);
            }
          },
        },
      ]
    );
  };

  const getInitials = (name) => {
    if (!name) return '👤';
    const names = name.split(' ');
    if (names.length >= 2) {
      return names[0][0] + names[1][0];
    }
    return name[0];
  };

  const MENU_ITEMS = [
    { id: 1, title: 'Edit Profile', icon: '👤', screen: 'EditProfile' },
    { id: 2, title: 'My Orders', icon: '📦', screen: 'MyOrders' },
    { id: 3, title: 'Saved Addresses', icon: '📍', screen: 'DeliveryAddress' },
    { id: 4, title: 'Support', icon: '💬', action: 'support' },
    { id: 5, title: 'About', icon: 'ℹ️', action: 'about' },
  ];

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.loadingEmoji}>⏳</Text>
        <Text style={styles.loadingText}>Loading profile...</Text>
      </View>
    );
  }

  const userName = userData?.name || auth.currentUser?.displayName || 'User';
  const userEmail = userData?.email || auth.currentUser?.email || 'user@example.com';
  const userPhone = userData?.phone || 'Not provided';

  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <View style={styles.profilePhoto}>
          <Text style={styles.profileInitials}>{getInitials(userName)}</Text>
        </View>
        <Text style={styles.name}>{userName}</Text>
        <Text style={styles.email}>{userEmail}</Text>
        {userPhone !== 'Not provided' && (
          <Text style={styles.phone}>📱 {userPhone}</Text>
        )}
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>0</Text>
          <Text style={styles.statLabel}>Orders</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>₹0</Text>
          <Text style={styles.statLabel}>Spent</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statValue}>0</Text>
          <Text style={styles.statLabel}>Reviews</Text>
        </View>
      </View>

      <View style={styles.menuContainer}>
        {MENU_ITEMS.map(item => (
          <TouchableOpacity 
            key={item.id} 
            style={styles.menuItem}
            onPress={() => handleMenuPress(item.id)}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuTitle}>{item.title}</Text>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
        
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>🚪 Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingEmoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  loadingText: {
    fontSize: 28,
    color: COLORS.grey,
  },
  header: {
    alignItems: 'center',
    paddingTop: 80,
    paddingBottom: 30,
    backgroundColor: COLORS.white,
  },
  profilePhoto: {
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    ...SHADOWS.medium,
  },
  profileInitials: {
    fontSize: 80,
    fontWeight: 'bold',
    color: COLORS.white,
    textTransform: 'uppercase',
  },
  name: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 8,
  },
  email: {
    fontSize: 28,
    color: COLORS.grey,
    marginBottom: 4,
  },
  phone: {
    fontSize: 26,
    color: COLORS.grey,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: SIZES.padding,
    paddingVertical: 20,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    ...SHADOWS.small,
  },
  statValue: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 22,
    color: COLORS.grey,
  },
  menuContainer: {
    padding: SIZES.padding,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 110,
    backgroundColor: COLORS.white,
    borderRadius: SIZES.cardRadius,
    paddingHorizontal: 20,
    marginBottom: SIZES.spacing,
    ...SHADOWS.small,
  },
  menuIcon: {
    fontSize: 50,
    marginRight: 20,
  },
  menuTitle: {
    flex: 1,
    fontSize: 36,
    color: COLORS.black,
  },
  arrow: {
    fontSize: 50,
    color: COLORS.grey,
  },
  logoutButton: {
    height: 110,
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.cardRadius,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  logoutText: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});
