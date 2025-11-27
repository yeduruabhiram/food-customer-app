import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Platform, Image } from 'react-native';
import * as Location from 'expo-location';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { COLORS, SHADOWS } from '../constants/theme';
import { useStore } from '../store/useStore';

export default function HomeScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState('Getting location...');
  const [userName, setUserName] = useState('Guest');
  const [foodItems, setFoodItems] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const addToCart = useStore(state => state.addToCart);
  const user = useStore(state => state.user);

  // Fetch food items and offers from Firebase
  useEffect(() => {
    fetchFoodItems();
    fetchOffers();
  }, []);

  const fetchFoodItems = async () => {
    try {
      setLoading(true);
      // Fetch all available food items
      const foodQuery = query(
        collection(db, 'foodItems'),
        where('available', '==', true)
      );
      const foodSnapshot = await getDocs(foodQuery);
      const foodData = foodSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        // Calculate random distance for demo (in real app, use geolocation)
        distance: (Math.random() * 6 + 1).toFixed(1),
      }));
      setFoodItems(foodData);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching food items:', error);
      setLoading(false);
    }
  };

  const fetchOffers = async () => {
    try {
      const offersQuery = query(
        collection(db, 'offers'),
        where('active', '==', true)
      );
      const offersSnapshot = await getDocs(offersQuery);
      const offersData = offersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })).filter(offer => {
        // Filter out expired offers
        const validUntil = offer.validUntil?.toDate?.() || new Date(offer.validUntil);
        return validUntil > new Date();
      });
      setOffers(offersData);
    } catch (error) {
      console.error('Error fetching offers:', error);
    }
  };

  // Get user name from store or Firebase
  useEffect(() => {
    if (user?.displayName) {
      setUserName(user.displayName);
    } else if (user?.email) {
      // Extract name from email (before @)
      const name = user.email.split('@')[0];
      setUserName(name.charAt(0).toUpperCase() + name.slice(1));
    }
  }, [user]);

  // Get real-time location
  useEffect(() => {
    (async () => {
      try {
        // Request location permission
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setAddress('Location permission denied');
          return;
        }

        // Get current location
        const currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLocation(currentLocation);

        // Reverse geocode to get address
        const [addressData] = await Location.reverseGeocodeAsync({
          latitude: currentLocation.coords.latitude,
          longitude: currentLocation.coords.longitude,
        });

        if (addressData) {
          // Format address
          const formattedAddress = [
            addressData.street || addressData.name,
            addressData.city,
            addressData.region,
          ]
            .filter(Boolean)
            .join(', ');
          
          setAddress(formattedAddress || 'Location found');
        }
      } catch (error) {
        console.log('Location error:', error);
        if (Platform.OS === 'web') {
          setAddress('Mumbai, Maharashtra (Web Demo)');
        } else {
          setAddress('Unable to get location');
        }
      }
    })();
  }, []);

  const handleFoodPress = (item) => {
    navigation.navigate('FoodDetail', { item });
  };

  const filteredItems = foodItems.filter(item =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={{ fontSize: 48, marginBottom: 20 }}>⏳</Text>
        <Text style={{ fontSize: 18, color: COLORS.grey }}>Loading food items...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header with Welcome and Location */}
      <View style={styles.header}>
        <View style={styles.topRow}>
          {/* Left: Welcome Message */}
          <View style={styles.welcomeContainer}>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>{userName} 👋</Text>
          </View>

          {/* Right: Real-time Location */}
          <TouchableOpacity style={styles.locationButton}>
            <Text style={styles.locationIcon}>📍</Text>
            <View style={styles.locationInfo}>
              <Text style={styles.locationLabel}>Location</Text>
              <Text style={styles.locationText} numberOfLines={1}>
                {address}
              </Text>
            </View>
          </TouchableOpacity>
        </View>
        
        <Text style={styles.radiusText}>Showing food within 7 km radius</Text>
      </View>

      {/* Search Bar with Filters */}
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search for food..."
            placeholderTextColor={COLORS.grey}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        <TouchableOpacity style={styles.filterButton}>
          <Text style={styles.filterIcon}>⚙️</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.filterButton}>
          <Text style={styles.filterIcon}>📂</Text>
        </TouchableOpacity>
      </View>

      {/* Food Items Grid */}
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Offers Section */}
        {offers.length > 0 && (
          <View style={styles.offersSection}>
            <Text style={styles.sectionTitle}>🎁 Special Offers</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {offers.map((offer) => (
                <TouchableOpacity
                  key={offer.id}
                  style={styles.offerCard}
                  activeOpacity={0.9}
                >
                  {offer.imageUrl ? (
                    <Image 
                      source={{ uri: offer.imageUrl }} 
                      style={styles.offerImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.offerPlaceholder}>
                      <Text style={styles.offerEmoji}>🎁</Text>
                    </View>
                  )}
                  <View style={styles.offerBadge}>
                    <Text style={styles.offerBadgeText}>{offer.discountPercent}% OFF</Text>
                  </View>
                  <View style={styles.offerDetails}>
                    <Text style={styles.offerTitle}>{offer.title}</Text>
                    <Text style={styles.offerDescription} numberOfLines={2}>
                      {offer.description}
                    </Text>
                    {offer.code && (
                      <View style={styles.offerCodeContainer}>
                        <Text style={styles.offerCode}>Code: {offer.code}</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        <Text style={styles.sectionTitle}>Available Near You</Text>
        
        {filteredItems.length === 0 ? (
          <View style={{ padding: 60, alignItems: 'center', backgroundColor: COLORS.white, borderRadius: 26, marginHorizontal: 28 }}>
            <Text style={{ fontSize: 80, marginBottom: 20 }}>🍽️</Text>
            <Text style={{ fontSize: 32, color: COLORS.grey, textAlign: 'center' }}>
              No food items available yet
            </Text>
            <Text style={{ fontSize: 26, color: COLORS.grey, textAlign: 'center', marginTop: 10 }}>
              Check back soon!
            </Text>
          </View>
        ) : (
          <View style={styles.foodGrid}>
            {filteredItems.map((item, index) => {
              const isCircle = index % 2 === 1; // Alternate between square and circle
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[styles.foodGridItem, { width: '48%' }]}
                  onPress={() => handleFoodPress(item)}
                  activeOpacity={0.9}
                >
                  {/* Food Image */}
                  <View style={[
                    styles.foodImageContainerGrid,
                    isCircle && styles.foodImageCircle
                  ]}>
                    {item.imageUrl ? (
                      <Image 
                        source={{ uri: item.imageUrl }} 
                        style={[styles.foodImageGrid, isCircle && styles.foodImageCircle]}
                        resizeMode="cover"
                      />
                    ) : (
                      <Text style={styles.foodEmojiGrid}>{item.emoji}</Text>
                    )}
                  </View>

                  {/* Food Details */}
                  <View style={styles.foodDetailsGrid}>
                    <Text style={styles.foodNameGrid} numberOfLines={1}>
                      {item.name}
                    </Text>
                    <Text style={styles.restaurantNameGrid} numberOfLines={1}>
                      {item.supplierName || 'Restaurant'}
                    </Text>
                    
                    <View style={styles.foodFooterGrid}>
                      <Text style={styles.priceGrid}>₹{item.price}</Text>
                      <View style={styles.ratingBadgeGrid}>
                        <Text style={styles.ratingTextGrid}>⭐ {item.rating}</Text>
                      </View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Bottom Safe Area Padding */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 28,
    paddingBottom: 20,
    backgroundColor: COLORS.white,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
    gap: 16,
  },
  welcomeContainer: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 30,
    color: COLORS.grey,
    marginBottom: 4,
  },
  userName: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    maxWidth: '45%',
    ...SHADOWS.small,
  },
  locationIcon: {
    fontSize: 28,
    marginRight: 8,
  },
  locationInfo: {
    flex: 1,
  },
  locationLabel: {
    fontSize: 22,
    color: COLORS.grey,
    marginBottom: 2,
  },
  locationText: {
    fontSize: 26,
    fontWeight: '600',
    color: COLORS.black,
  },
  radiusText: {
    fontSize: 28,
    color: COLORS.primary,
    marginTop: 4,
    fontWeight: '500',
  },
  searchSection: {
    flexDirection: 'row',
    paddingHorizontal: 28,
    marginBottom: 24,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    height: 110,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    ...SHADOWS.small,
  },
  searchIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 34,
    color: COLORS.black,
  },
  filterButton: {
    width: 110,
    height: 110,
    backgroundColor: COLORS.white,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
    ...SHADOWS.small,
  },
  filterIcon: {
    fontSize: 36,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 28,
  },
  offersSection: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 20,
    paddingHorizontal: 28,
  },
  offerCard: {
    width: 380,
    height: 280,
    marginLeft: 28,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    ...SHADOWS.medium,
  },
  offerImage: {
    width: '100%',
    height: '100%',
  },
  offerPlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  offerEmoji: {
    fontSize: 100,
  },
  offerBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  offerBadgeText: {
    color: COLORS.white,
    fontSize: 28,
    fontWeight: 'bold',
  },
  offerDetails: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    padding: 16,
  },
  offerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 6,
  },
  offerDescription: {
    fontSize: 24,
    color: COLORS.grey,
    marginBottom: 8,
  },
  offerCodeContainer: {
    backgroundColor: '#FFF5E6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  offerCode: {
    fontSize: 22,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  foodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    justifyContent: 'space-between',
  },
  foodGridItem: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    ...SHADOWS.medium,
  },
  foodImageContainerGrid: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: 20,
  },
  foodImageCircle: {
    borderRadius: 1000,
  },
  foodImageGrid: {
    width: '100%',
    height: '100%',
  },
  foodEmojiGrid: {
    fontSize: 70,
  },
  foodDetailsGrid: {
    padding: 12,
  },
  foodNameGrid: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 4,
  },
  restaurantNameGrid: {
    fontSize: 20,
    color: COLORS.grey,
    marginBottom: 8,
  },
  foodFooterGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceGrid: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  ratingBadgeGrid: {
    backgroundColor: '#FFF5E6',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  ratingTextGrid: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.primary,
  },
  foodCard: {
    backgroundColor: COLORS.white,
    borderRadius: 26,
    marginBottom: 24,
    marginHorizontal: 28,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 5,
  },
  foodImageContainer: {
    width: '100%',
    height: 320,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  foodImage: {
    width: '100%',
    height: '100%',
  },
  foodEmoji: {
    fontSize: 140,
  },
  foodDetails: {
    padding: 20,
  },
  foodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  foodName: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.black,
    flex: 1,
  },
  arrow: {
    fontSize: 50,
    color: COLORS.grey,
    marginLeft: 10,
  },
  restaurantName: {
    fontSize: 32,
    color: '#777777',
    marginBottom: 6,
  },
  description: {
    fontSize: 28,
    color: COLORS.grey,
    marginBottom: 8,
  },
  deliveryTime: {
    fontSize: 26,
    color: COLORS.primary,
    marginBottom: 16,
    fontWeight: '500',
  },
  foodFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  badges: {
    flexDirection: 'row',
    gap: 10,
  },
  distanceBadge: {
    height: 48,
    paddingHorizontal: 16,
    backgroundColor: COLORS.lightGrey,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  distanceText: {
    fontSize: 26,
    color: COLORS.black,
    fontWeight: '500',
  },
  ratingBadge: {
    height: 48,
    paddingHorizontal: 16,
    backgroundColor: '#FFF8E1',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ratingText: {
    fontSize: 26,
    color: COLORS.black,
    fontWeight: '500',
  },
  bottomSpacer: {
    height: 34, // Bottom safe area
  },
});
