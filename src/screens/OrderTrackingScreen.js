import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, ScrollView, Linking, Alert } from 'react-native';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../config/firebase';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';

// Conditionally import MapView only for native platforms
let MapView, Marker, Polyline;
if (Platform.OS !== 'web') {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  Polyline = Maps.Polyline;
}

// MapTiler API Key
const MAPTILER_API_KEY = 'zxngMMrctdkZSys6Tqjp';

export default function OrderTrackingScreen({ route, navigation }) {
  const { orderId, orderData: initialOrderData } = route.params || {};
  const [orderData, setOrderData] = useState(initialOrderData || null);
  const [loading, setLoading] = useState(!initialOrderData);
  const [userLocation, setUserLocation] = useState(null);
  const [deliveryLocation, setDeliveryLocation] = useState(null);

  useEffect(() => {
    if (!orderId) return;

    // Subscribe to real-time order updates
    const unsubscribe = onSnapshot(doc(db, 'orders', orderId), (doc) => {
      if (doc.exists()) {
        const data = { id: doc.id, ...doc.data() };
        setOrderData(data);
        
        // Update delivery agent location if available
        if (data.deliveryAgentLocation) {
          setDeliveryLocation({
            latitude: data.deliveryAgentLocation.latitude,
            longitude: data.deliveryAgentLocation.longitude,
          });
        }
        
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [orderId]);

  useEffect(() => {
    // Get user's current location
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({});
          setUserLocation({
            latitude: location.coords.latitude,
            longitude: location.coords.longitude,
          });
        } else {
          // Default location (Delhi)
          setUserLocation({
            latitude: 28.6139,
            longitude: 77.2090,
          });
        }
      } catch (error) {
        console.error('Error getting location:', error);
        // Default location
        setUserLocation({
          latitude: 28.6139,
          longitude: 77.2090,
        });
      }
    })();
  }, []);

  const region = userLocation ? {
    latitude: userLocation.latitude,
    longitude: userLocation.longitude,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  } : {
    latitude: 28.6139,
    longitude: 77.2090,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  };

  const getStatusInfo = () => {
    if (!orderData) return { title: 'Loading...', icon: '⏳', color: COLORS.grey };
    
    switch (orderData.status) {
      case 'pending':
        return { 
          title: 'Order Placed', 
          subtitle: 'Waiting for restaurant confirmation',
          icon: '📝', 
          color: '#FFA500' 
        };
      case 'preparing':
        return { 
          title: 'Preparing Your Food', 
          subtitle: 'The restaurant is preparing your order',
          icon: '👨‍🍳', 
          color: '#FF6B6B' 
        };
      case 'ready':
        return { 
          title: 'Ready for Pickup', 
          subtitle: 'Waiting for delivery agent',
          icon: '📦', 
          color: '#4ECDC4' 
        };
      case 'picked_up':
        return { 
          title: 'Out for Delivery', 
          subtitle: 'Your order is on the way',
          icon: '🚴', 
          color: '#95E1D3' 
        };
      case 'completed':
        return { 
          title: 'Delivered', 
          subtitle: 'Enjoy your meal!',
          icon: '✅', 
          color: '#4CAF50' 
        };
      default:
        return { 
          title: 'Processing', 
          subtitle: 'Please wait...',
          icon: '⏳', 
          color: COLORS.grey 
        };
    }
  };

  const statusInfo = getStatusInfo();

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ fontSize: 80, marginBottom: 20 }}>⏳</Text>
        <Text style={{ fontSize: 32, color: COLORS.grey }}>Loading order details...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Back Button */}
      <TouchableOpacity 
        style={styles.backButton} 
        onPress={() => navigation.goBack()}
      >
        <Text style={styles.backIcon}>←</Text>
      </TouchableOpacity>

      {Platform.OS === 'web' ? (
        <View style={[styles.map, styles.mapPlaceholder]}>
          <Text style={styles.mapText}>🗺️</Text>
          <Text style={styles.mapSubtext}>Live Tracking</Text>
          <Text style={styles.mapNote}>
            {userLocation 
              ? `Your location: ${userLocation.latitude.toFixed(4)}, ${userLocation.longitude.toFixed(4)}`
              : 'Getting your location...'}
          </Text>
          {deliveryLocation && (
            <Text style={styles.mapNote}>
              Delivery agent nearby!
            </Text>
          )}
        </View>
      ) : (
        <MapView 
          style={styles.map} 
          initialRegion={region}
          showsUserLocation={true}
          showsMyLocationButton={true}
          followsUserLocation={true}
        >
          {/* User Location Marker */}
          {userLocation && (
            <Marker 
              coordinate={userLocation} 
              title="Your Location"
              pinColor="blue"
            >
              <View style={styles.userMarker}>
                <Text style={styles.markerText}>📍</Text>
              </View>
            </Marker>
          )}
          
          {/* Delivery Agent Location Marker - Live Location */}
          {deliveryLocation && orderData.status === 'picked_up' && (
            <Marker 
              coordinate={deliveryLocation} 
              title={orderData.deliveryAgentName || "Delivery Agent"}
              description="On the way to you"
              pinColor="red"
            >
              <View style={styles.deliveryMarker}>
                <View style={styles.bikeIconContainer}>
                  <Text style={styles.bikeIcon}>🚴</Text>
                </View>
              </View>
            </Marker>
          )}
          
          {/* Route Line */}
          {userLocation && deliveryLocation && (
            <Polyline
              coordinates={[userLocation, deliveryLocation]}
              strokeColor={COLORS.primary}
              strokeWidth={4}
              lineDashPattern={[1]}
            />
          )}
        </MapView>
      )}

      <View style={styles.detailsCard}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Live Tracking Banner */}
          {orderData.status === 'picked_up' && deliveryLocation && (
            <View style={styles.liveTrackingBanner}>
              <View style={styles.liveIndicator}>
                <View style={styles.pulseDot} />
                <Text style={styles.liveText}>LIVE TRACKING</Text>
              </View>
              <View style={styles.trackingInfoRow}>
                <View style={styles.trackingInfo}>
                  <Text style={styles.trackingLabel}>Agent</Text>
                  <Text style={styles.trackingValue}>🚴 {orderData.deliveryAgentName || 'On the way'}</Text>
                </View>
                <View style={styles.trackingInfo}>
                  <Text style={styles.trackingLabel}>ETA</Text>
                  <Text style={styles.trackingValue}>{orderData.estimatedTime || '10-15 min'}</Text>
                </View>
              </View>
              <Text style={styles.trackingSubtext}>
                📍 Track their location on the map above
              </Text>
            </View>
          )}

          {/* Status Header */}
          <View style={[styles.statusHeader, { backgroundColor: statusInfo.color + '20' }]}>
            <Text style={styles.statusIcon}>{statusInfo.icon}</Text>
            <Text style={styles.statusTitle}>{statusInfo.title}</Text>
            <Text style={styles.statusSubtitle}>{statusInfo.subtitle}</Text>
          </View>

          {/* Order Timeline */}
          <View style={styles.timeline}>
            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, orderData.status !== 'pending' && styles.timelineDotActive]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Order Placed</Text>
                <Text style={styles.timelineTime}>
                  {orderData.createdAt?.toDate?.().toLocaleTimeString() || 'Just now'}
                </Text>
              </View>
            </View>

            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, ['preparing', 'ready', 'picked_up', 'completed'].includes(orderData.status) && styles.timelineDotActive]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Preparing</Text>
                <Text style={styles.timelineTime}>
                  {orderData.status === 'preparing' ? 'In progress...' : ''}
                </Text>
              </View>
            </View>

            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, ['ready', 'picked_up', 'completed'].includes(orderData.status) && styles.timelineDotActive]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Ready for Pickup</Text>
                <Text style={styles.timelineTime}>
                  {orderData.status === 'ready' ? 'Waiting for delivery agent' : ''}
                </Text>
              </View>
            </View>

            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, ['picked_up', 'completed'].includes(orderData.status) && styles.timelineDotActive]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Out for Delivery</Text>
                <Text style={styles.timelineTime}>
                  {orderData.status === 'picked_up' ? 'On the way' : ''}
                </Text>
              </View>
            </View>

            <View style={styles.timelineItem}>
              <View style={[styles.timelineDot, orderData.status === 'completed' && styles.timelineDotActive]} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineTitle}>Delivered</Text>
                <Text style={styles.timelineTime}>
                  {orderData.status === 'completed' ? 'Completed' : ''}
                </Text>
              </View>
            </View>
          </View>

          {/* Order Details */}
          <View style={styles.orderDetails}>
            <Text style={styles.sectionTitle}>Order Details</Text>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Order ID:</Text>
              <Text style={styles.detailValue}>#{orderId?.slice(-8).toUpperCase()}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Restaurant:</Text>
              <Text style={styles.detailValue}>{orderData.supplierName}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Total Amount:</Text>
              <Text style={styles.detailValue}>₹{orderData.total}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment:</Text>
              <Text style={styles.detailValue}>
                {orderData.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Paid Online'}
              </Text>
            </View>
          </View>

          {/* Delivery Code - Show when out for delivery */}
          {orderData.status === 'picked_up' && orderData.deliveryCode && (
            <View style={styles.deliveryCodeSection}>
              <Text style={styles.sectionTitle}>🔐 Delivery Verification Code</Text>
              <Text style={styles.deliveryCodeSubtitle}>
                Share this code with the delivery person to confirm delivery
              </Text>
              <View style={styles.deliveryCodeBox}>
                <Text style={styles.deliveryCode}>{orderData.deliveryCode}</Text>
              </View>
              <Text style={styles.deliveryCodeNote}>
                ⚠️ Do not share this code until you receive your order
              </Text>
            </View>
          )}

          {/* Delivery Address */}
          <View style={styles.addressSection}>
            <Text style={styles.sectionTitle}>Delivery Address</Text>
            <Text style={styles.addressText}>{orderData.deliveryAddress}</Text>
          </View>

          {/* Delivery Agent Info - Show when out for delivery */}
          {orderData.status === 'picked_up' && orderData.deliveryAgentPhone && (
            <View style={styles.deliveryAgentCard}>
              <View style={styles.agentHeader}>
                <View style={styles.agentAvatarContainer}>
                  <Ionicons name="person-circle" size={60} color={COLORS.primary} />
                </View>
                <View style={styles.agentInfo}>
                  <Text style={styles.agentName}>{orderData.deliveryAgentName || 'Delivery Agent'}</Text>
                  <View style={styles.agentRating}>
                    <Ionicons name="star" size={14} color="#FFC107" />
                    <Text style={styles.agentRatingText}>
                      {orderData.deliveryAgentRating || '4.8'} • {orderData.deliveryAgentTrips || '500+'} trips
                    </Text>
                  </View>
                </View>
              </View>

              {/* Contact Buttons */}
              <View style={styles.contactButtonsContainer}>
                <TouchableOpacity 
                  style={styles.contactButton}
                  onPress={() => {
                    const phoneNumber = `tel:${orderData.deliveryAgentPhone}`;
                    Linking.openURL(phoneNumber).catch(() => {
                      Alert.alert('Error', 'Unable to make call');
                    });
                  }}
                >
                  <Ionicons name="call" size={20} color={COLORS.white} />
                  <Text style={styles.contactButtonText}>Call</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={[styles.contactButton, styles.chatButton]}
                  onPress={() => {
                    const message = `Hi, I'm tracking my order. Can you confirm your ETA?`;
                    const phoneNumber = orderData.deliveryAgentPhone.replace(/\D/g, '');
                    const whatsappUrl = `whatsapp://send?phone=+91${phoneNumber}&text=${encodeURIComponent(message)}`;
                    
                    Linking.openURL(whatsappUrl).catch(() => {
                      Alert.alert('WhatsApp Not Installed', 'Please install WhatsApp to chat with the delivery agent');
                    });
                  }}
                >
                  <Ionicons name="chatbubble" size={20} color={COLORS.white} />
                  <Text style={styles.contactButtonText}>Chat</Text>
                </TouchableOpacity>
              </View>

              <Text style={styles.agentPhoneLabel}>Phone: {orderData.deliveryAgentPhone}</Text>
            </View>
          )}

          <TouchableOpacity 
            style={styles.homeButton} 
            onPress={() => navigation.reset({
              index: 0,
              routes: [{ name: 'Main' }],
            })}
          >
            <Text style={styles.homeButtonText}>Back to Home</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 28,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    ...SHADOWS.medium,
  },
  backIcon: {
    fontSize: 32,
    color: COLORS.black,
  },
  map: {
    flex: 1,
  },
  mapPlaceholder: {
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapText: {
    fontSize: 120,
    marginBottom: 20,
  },
  mapSubtext: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 10,
  },
  mapNote: {
    fontSize: 28,
    color: COLORS.grey,
  },
  detailsCard: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    maxHeight: '80%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: SIZES.cardRadius,
    borderTopRightRadius: SIZES.cardRadius,
    padding: SIZES.padding,
    ...SHADOWS.medium,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  statusHeader: {
    padding: 24,
    borderRadius: 20,
    alignItems: 'center',
    marginBottom: 30,
  },
  statusIcon: {
    fontSize: 80,
    marginBottom: 12,
  },
  statusTitle: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 8,
  },
  statusSubtitle: {
    fontSize: 28,
    color: COLORS.grey,
  },
  timeline: {
    marginBottom: 30,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: 24,
  },
  timelineDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.lightGrey,
    marginRight: 16,
    marginTop: 4,
  },
  timelineDotActive: {
    backgroundColor: COLORS.primary,
  },
  timelineContent: {
    flex: 1,
  },
  timelineTitle: {
    fontSize: 30,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 4,
  },
  timelineTime: {
    fontSize: 26,
    color: COLORS.grey,
  },
  orderDetails: {
    backgroundColor: COLORS.lightGrey,
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 28,
    color: COLORS.grey,
  },
  detailValue: {
    fontSize: 28,
    fontWeight: '600',
    color: COLORS.black,
  },
  addressSection: {
    backgroundColor: COLORS.lightGrey,
    padding: 20,
    borderRadius: 20,
    marginBottom: 20,
  },
  addressText: {
    fontSize: 28,
    color: COLORS.black,
    lineHeight: 38,
  },
  deliveryCodeSection: {
    backgroundColor: '#E8F5E9',
    padding: 24,
    borderRadius: 20,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#4CAF50',
    alignItems: 'center',
  },
  deliveryCodeSubtitle: {
    fontSize: 24,
    color: '#2E7D32',
    textAlign: 'center',
    marginBottom: 20,
  },
  deliveryCodeBox: {
    backgroundColor: COLORS.white,
    paddingVertical: 24,
    paddingHorizontal: 40,
    borderRadius: 16,
    marginBottom: 16,
    borderWidth: 3,
    borderColor: '#4CAF50',
    borderStyle: 'dashed',
  },
  deliveryCode: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#2E7D32',
    letterSpacing: 8,
    fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
  },
  deliveryCodeNote: {
    fontSize: 22,
    color: '#F57C00',
    textAlign: 'center',
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 20,
    marginBottom: 20,
  },
  actionButton: {
    alignItems: 'center',
    backgroundColor: COLORS.primary,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 20,
    ...SHADOWS.small,
  },
  actionEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  actionText: {
    fontSize: 24,
    color: COLORS.white,
    fontWeight: '600',
  },
  homeButton: {
    backgroundColor: COLORS.white,
    height: 100,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  homeButtonText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  userMarker: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: COLORS.white,
    ...SHADOWS.medium,
  },
  deliveryMarker: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#FF5722',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: COLORS.white,
    ...SHADOWS.medium,
    shadowColor: '#FF5722',
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  bikeIconContainer: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  bikeIcon: {
    fontSize: 32,
  },
  markerText: {
    fontSize: 28,
  },
  deliveryAgentCard: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.primary,
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    ...SHADOWS.medium,
  },
  agentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  agentAvatarContainer: {
    marginRight: 16,
  },
  agentInfo: {
    flex: 1,
  },
  agentName: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.black,
    marginBottom: 4,
  },
  agentRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  agentRatingText: {
    fontSize: 13,
    color: COLORS.grey,
    fontWeight: '500',
  },
  contactButtonsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    ...SHADOWS.small,
  },
  chatButton: {
    backgroundColor: '#25D366',
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.white,
  },
  agentPhoneLabel: {
    fontSize: 12,
    color: COLORS.grey,
    textAlign: 'center',
    fontWeight: '500',
  },
  liveTrackingBanner: {
    backgroundColor: '#E3F2FD',
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#2196F3',
    ...SHADOWS.small,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  pulseDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#FF5722',
    marginRight: 8,
  },
  liveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FF5722',
    letterSpacing: 1.5,
  },
  trackingInfoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  trackingInfo: {
    flex: 1,
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#FF5722',
  },
  trackingLabel: {
    fontSize: 11,
    color: COLORS.grey,
    fontWeight: '600',
    marginBottom: 4,
  },
  trackingValue: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  trackingSubtext: {
    fontSize: 13,
    color: '#424242',
    fontWeight: '500',
  },
});
