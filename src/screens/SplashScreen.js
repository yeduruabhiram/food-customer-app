import { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../constants/theme';

export default function SplashScreen({ navigation }) {
  useEffect(() => {
    console.log('SplashScreen mounted');
    const timer = setTimeout(() => {
      console.log('Navigating to Login');
      navigation.replace('Login');
    }, 2500);
    
    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <View style={styles.container}>
      {/* Illustration Container with Shadow */}
      <View style={styles.illustrationContainer}>
        <View style={styles.illustration}>
          {/* Chef Hat */}
          <Text style={styles.chefHat}>👨‍🍳</Text>
          
          {/* Food Bowl */}
          <View style={styles.foodRow}>
            <Text style={styles.foodIcon}>🍜</Text>
          </View>
          
          {/* Utensils */}
          <View style={styles.utensilsRow}>
            <Text style={styles.utensil}>🥄</Text>
            <Text style={styles.utensil}>🍴</Text>
          </View>
          
          {/* Small Ingredients */}
          <View style={styles.ingredientsRow}>
            <Text style={styles.ingredient}>🥕</Text>
            <Text style={styles.ingredient}>🌶️</Text>
            <Text style={styles.ingredient}>🧄</Text>
          </View>
        </View>
      </View>

      {/* App Name */}
      <Text style={styles.appName}>Mentneo</Text>
      
      {/* Tagline */}
      <Text style={styles.tagline}>Smart Food, Smart Living</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 44, // Top safe area
    paddingBottom: 34, // Bottom safe area
  },
  illustrationContainer: {
    width: 420,
    height: 420,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 50,
  },
  illustration: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 210,
    shadowColor: '#F7931A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 24,
    elevation: 8,
  },
  chefHat: {
    fontSize: 100,
    marginBottom: 10,
  },
  foodRow: {
    flexDirection: 'row',
    marginBottom: 15,
  },
  foodIcon: {
    fontSize: 90,
  },
  utensilsRow: {
    flexDirection: 'row',
    gap: 30,
    marginBottom: 15,
  },
  utensil: {
    fontSize: 50,
  },
  ingredientsRow: {
    flexDirection: 'row',
    gap: 20,
    marginTop: 5,
  },
  ingredient: {
    fontSize: 35,
  },
  appName: {
    fontSize: 76,
    fontWeight: 'bold',
    color: COLORS.black,
    letterSpacing: 1,
    marginBottom: 12,
    textAlign: 'center',
  },
  tagline: {
    fontSize: 42,
    color: COLORS.lightOrange,
    letterSpacing: 0.5,
    textAlign: 'center',
    fontWeight: '500',
  },
});
