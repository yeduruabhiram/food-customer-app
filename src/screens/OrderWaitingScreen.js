import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { COLORS, SIZES } from '../constants/theme';

const QUOTES = [
  "🍕 Your delicious meal is being prepared...",
  "👨‍🍳 Our chef is working their magic!",
  "🔥 Fresh ingredients, amazing taste!",
  "⏰ Good food takes time, great food is worth the wait",
  "🎯 Quality over speed, always!",
  "🌟 Your order is our priority",
  "🚀 Almost ready to deliver happiness!",
  "💯 Made with love and care",
  "🎨 Crafting your perfect meal",
  "✨ Excellence in every bite",
];

export default function OrderWaitingScreen({ route, navigation }) {
  const { orderId } = route.params;
  const [currentQuote, setCurrentQuote] = useState(0);
  const [orderStatus, setOrderStatus] = useState('pending');

  useEffect(() => {
    // Rotate quotes every 3 seconds
    const quoteInterval = setInterval(() => {
      setCurrentQuote((prev) => (prev + 1) % QUOTES.length);
    }, 3000);

    return () => clearInterval(quoteInterval);
  }, []);

  useEffect(() => {
    // Listen to order status changes
    if (!orderId) return;

    const orderRef = doc(db, 'orders', orderId);
    const unsubscribe = onSnapshot(orderRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setOrderStatus(data.status);

        // When supplier accepts (status changes to 'preparing')
        if (data.status === 'preparing' && data.deliveryAgentId) {
          // Both supplier and delivery agent accepted
          navigation.replace('OrderTracking');
        } else if (data.status === 'preparing') {
          // Supplier accepted, waiting for delivery agent
          // Continue showing loading
        } else if (data.status === 'cancelled') {
          alert('Order was cancelled');
          navigation.replace('Home');
        }
      }
    });

    return () => unsubscribe();
  }, [orderId]);

  const getStatusMessage = () => {
    switch (orderStatus) {
      case 'pending':
        return '⏳ Waiting for restaurant to accept...';
      case 'preparing':
        return '👨‍🍳 Restaurant accepted! Finding delivery partner...';
      default:
        return '🔄 Processing your order...';
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* Animated Icon */}
        <View style={styles.iconContainer}>
          <Text style={styles.mainIcon}>🍽️</Text>
          <ActivityIndicator size="large" color={COLORS.primary} style={styles.loader} />
        </View>

        {/* Status Message */}
        <Text style={styles.statusText}>{getStatusMessage()}</Text>

        {/* Rotating Quote */}
        <View style={styles.quoteContainer}>
          <Text style={styles.quote}>{QUOTES[currentQuote]}</Text>
        </View>

        {/* Progress Indicators */}
        <View style={styles.progressContainer}>
          <View style={styles.progressStep}>
            <View style={[styles.progressDot, styles.progressDotActive]}>
              <Text style={styles.progressIcon}>✓</Text>
            </View>
            <Text style={styles.progressLabel}>Order Placed</Text>
          </View>

          <View style={styles.progressLine} />

          <View style={styles.progressStep}>
            <View style={[
              styles.progressDot,
              orderStatus !== 'pending' && styles.progressDotActive
            ]}>
              {orderStatus !== 'pending' ? (
                <Text style={styles.progressIcon}>✓</Text>
              ) : (
                <ActivityIndicator size="small" color={COLORS.white} />
              )}
            </View>
            <Text style={styles.progressLabel}>Restaurant</Text>
          </View>

          <View style={styles.progressLine} />

          <View style={styles.progressStep}>
            <View style={styles.progressDot}>
              <ActivityIndicator size="small" color={COLORS.white} />
            </View>
            <Text style={styles.progressLabel}>Delivery</Text>
          </View>
        </View>

        {/* Additional Info */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            💡 Your order will be automatically assigned to the nearest delivery partner
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding,
  },
  iconContainer: {
    position: 'relative',
    marginBottom: 60,
  },
  mainIcon: {
    fontSize: 150,
  },
  loader: {
    position: 'absolute',
    bottom: -20,
    alignSelf: 'center',
  },
  statusText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.black,
    textAlign: 'center',
    marginBottom: 40,
  },
  quoteContainer: {
    backgroundColor: '#FFF5E6',
    padding: 24,
    borderRadius: 20,
    marginBottom: 60,
    minHeight: 100,
    justifyContent: 'center',
  },
  quote: {
    fontSize: 30,
    color: COLORS.primary,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 40,
  },
  progressStep: {
    alignItems: 'center',
  },
  progressDot: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  progressDotActive: {
    backgroundColor: COLORS.primary,
  },
  progressIcon: {
    fontSize: 32,
    color: COLORS.white,
  },
  progressLine: {
    width: 60,
    height: 3,
    backgroundColor: COLORS.lightGrey,
    marginHorizontal: 8,
    marginBottom: 40,
  },
  progressLabel: {
    fontSize: 24,
    color: COLORS.grey,
    textAlign: 'center',
  },
  infoBox: {
    backgroundColor: '#E3F2FD',
    padding: 20,
    borderRadius: 16,
    marginTop: 20,
  },
  infoText: {
    fontSize: 26,
    color: '#1976D2',
    textAlign: 'center',
  },
});
