import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function OrderSuccessScreen({ route, navigation }) {
  const { orderId, orderData } = route.params || {};

  const handleTrackOrder = () => {
    navigation.navigate('OrderTracking', { orderId, orderData });
  };

  const handleGoHome = () => {
    // Navigate to Main tabs and reset the navigation stack
    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
  };

  return (
    <View style={styles.container}>
      <View style={styles.successIcon}>
        <Text style={styles.checkmark}>✅</Text>
      </View>
      
      <Text style={styles.title}>Order Placed!</Text>
      <Text style={styles.subtitle}>Your order has been confirmed</Text>
      
      {orderId && (
        <View style={styles.orderIdCard}>
          <Text style={styles.orderIdLabel}>Order ID</Text>
          <Text style={styles.orderId}>#{orderId.slice(-8).toUpperCase()}</Text>
        </View>
      )}
      
      <View style={styles.confetti}>
        <Text style={styles.confettiItem}>🎉</Text>
        <Text style={styles.confettiItem}>🎊</Text>
        <Text style={styles.confettiItem}>✨</Text>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoText}>
          Your order is being prepared by the restaurant. You can track your order in real-time.
        </Text>
      </View>
      
      <TouchableOpacity style={styles.trackButton} onPress={handleTrackOrder}>
        <Text style={styles.trackButtonText}>Track Order</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.homeButton} onPress={handleGoHome}>
        <Text style={styles.homeButtonText}>Back to Home</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding,
  },
  successIcon: {
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 40,
  },
  checkmark: {
    fontSize: 120,
  },
  title: {
    fontSize: 72,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 15,
  },
  subtitle: {
    fontSize: 38,
    color: COLORS.grey,
    marginBottom: 30,
  },
  orderIdCard: {
    backgroundColor: '#FFF5E6',
    paddingHorizontal: 30,
    paddingVertical: 20,
    borderRadius: 20,
    marginBottom: 30,
    alignItems: 'center',
  },
  orderIdLabel: {
    fontSize: 26,
    color: COLORS.grey,
    marginBottom: 8,
  },
  orderId: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.primary,
    fontFamily: 'monospace',
  },
  confetti: {
    flexDirection: 'row',
    gap: 30,
    marginBottom: 40,
  },
  confettiItem: {
    fontSize: 60,
  },
  infoCard: {
    backgroundColor: COLORS.lightGrey,
    padding: 24,
    borderRadius: 20,
    marginBottom: 40,
    width: '100%',
  },
  infoText: {
    fontSize: 28,
    color: COLORS.black,
    textAlign: 'center',
    lineHeight: 40,
  },
  trackButton: {
    backgroundColor: COLORS.primary,
    height: SIZES.buttonHeight,
    borderRadius: SIZES.buttonRadius,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    marginBottom: 16,
    ...SHADOWS.medium,
  },
  trackButtonText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  homeButton: {
    backgroundColor: COLORS.white,
    height: SIZES.buttonHeight,
    borderRadius: SIZES.buttonRadius,
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  homeButtonText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
