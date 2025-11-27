import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Platform, 
  Image,
  Animated 
} from 'react-native';
import * as Location from 'expo-location';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useStore } from '../store/useStore';
import { PREMIUM_COLORS, PREMIUM_SPACING, PREMIUM_SHADOWS } from '../constants/premiumTheme';

export default function PremiumHomeScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState(null);
  const [address, setAddress] = useState('Getting location...');
  const [userName, setUserName] = useState('Guest');
  const [foodItems, setFoodItems] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeOrders, setActiveOrders] = useState(52);
  
  const user = useStore(state => state.user);

  const categories = [
    { id: 'all', name: 'All', icon: '🍽️' },
    { id: 'pizza', name: 'Pizza', icon: '🍕' },
    { id: 'biryani', name: 'Biryani', icon: '🍛' },
    { id: 'desserts', name: 'Desserts', icon: '🍰' },
    { id: 'veg', name: 'Pure Veg', icon: '🥗' },
    { id: 'chinese', name: 'Chinese', icon: '🥡' },
  ];

  useEffect(() => {
    fetchFoodItems();
    fetchOffers();
    getLocation();
  }, []);

  useEffect(() => {
    if (user?.displayName) {
      setUserName(user.displayName);
    } else if (user?.email) {
      const name = user.email.split('@')[0];
      setUserName(name.charAt(0).toUpperCase() + name.slice(1));
    }
  }, [user]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        setAddress('Mumbai, Maharashtra');
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      setLocation(currentLocation);

      const [addressData] = await Location.reverseGeocodeAsync({
        latitude: currentLocation.coords.latitude,
        longitude: currentLocation.coords.longitude,
      });

      if (addressData) {
        const formattedAddress = [addressData.city, addressData.region]
          .filter(Boolean)
          .join(', ');
        setAddress(formattedAddress || 'Location found');
      }
    } catch (error) {
      console.log('Location error:', error);
      setAddress(Platform.OS === 'web' ? 'Mumbai, Maharashtra' : 'Unable to get location');
    }
  };

  const fetchFoodItems = async () => {
    try {
      setLoading(true);
      const foodQuery = query(
        collection(db, 'foodItems'),
        where('available', '==', true)
      );
      const foodSnapshot = await getDocs(foodQuery);
      const foodData = foodSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        distance: (Math.random() * 6 + 1).toFixed(1),
        rating: doc.data().rating || (4 + Math.random()).toFixed(1),
        reviews: Math.floor(Math.random() * 20000) + 1000,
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
        const validUntil = offer.validUntil?.toDate?.() || new Date(offer.validUntil);
        return validUntil > new Date();
      });
      setOffers(offersData);
    } catch (error) {
      console.error('Error fetching offers:', error);
    }
  };

  const handleFoodPress = (item) => {
    navigation.navigate('FoodDetail', { item });
  };

  const filteredItems = foodItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || 
      item.category?.toLowerCase() === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.loadingEmoji}>⏳</Text>
        <Text style={styles.loadingText}>Loading delicious food...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView 
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Top Bar */}
        <View style={styles.topBar}>
          <View style={styles.welcomeSection}>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>{userName} 👋</Text>
          </View>
          <TouchableOpacity style={styles.locationChip}>
            <Text style={styles.locationIcon}>📍</Text>
            <Text style={styles.locationText} numberOfLines={1}>{address}</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar Section */}
        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search for food..."
              placeholderTextColor={PREMIUM_COLORS.textSecondary}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            <TouchableOpacity style={styles.voiceButton}>
              <Text style={styles.voiceIcon}>🎤</Text>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles.filterButton}>
            <Text style={styles.filterIcon}>⚙️</Text>
          </TouchableOpacity>
        </View>

        {/* Live Tracking Preview */}
        <View style={styles.liveTrackingCard}>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
          <Text style={styles.liveTrackingText}>
            🚴 {activeOrders} active riders delivering near you
          </Text>
          <Text style={styles.closestRider}>Closest delivery partner: 2.3 km away</Text>
        </View>

        {/* Quick Category Chips */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesSection}
          contentContainerStyle={styles.categoriesContent}
        >
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryChip,
                selectedCategory === category.name && styles.categoryChipActive
              ]}
              onPress={() => setSelectedCategory(category.name)}
            >
              <Text style={styles.categoryIcon}>{category.icon}</Text>
              <Text style={[
                styles.categoryText,
                selectedCategory === category.name && styles.categoryTextActive
              ]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Special Offers */}
        {offers.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🎁 Special Offers</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.offersContent}
            >
              {offers.map((offer, index) => (
                <TouchableOpacity
                  key={offer.id}
                  style={[
                    styles.offerCard,
                    { 
                      backgroundColor: index % 2 === 0 
                        ? 'linear-gradient(135deg, #FF8C00 0%, #FFA200 100%)'
                        : 'linear-gradient(135deg, #FFA200 0%, #FFD65A 100%)'
                    }
                  ]}
                  activeOpacity={0.9}
                >
                  <View style={styles.offerGradient}>
                    <View style={styles.offerBadge}>
                      <Text style={styles.offerBadgeText}>{offer.discountPercent}% OFF</Text>
                    </View>
                    <Text style={styles.offerTitle}>{offer.title}</Text>
                    <Text style={styles.offerDescription} numberOfLines={2}>
                      {offer.description}
                    </Text>
                    {offer.code && (
                      <View style={styles.offerCodeContainer}>
                        <Text style={styles.offerCode}>USE: {offer.code}</Text>
                      </View>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Available Near You */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Available Near You</Text>
            <Text style={styles.sectionSubtitle}>{filteredItems.length} restaurants</Text>
          </View>

          {filteredItems.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🍽️</Text>
              <Text style={styles.emptyText}>No food items available</Text>
              <Text style={styles.emptySubtext}>Try adjusting your filters</Text>
            </View>
          ) : (
            filteredItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.restaurantCard}
                onPress={() => handleFoodPress(item)}
                activeOpacity={0.95}
              >
                {/* Image Section */}
                <View style={styles.restaurantImageContainer}>
                  {item.imageUrl ? (
                    <Image 
                      source={{ uri: item.imageUrl }} 
                      style={styles.restaurantImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.restaurantImagePlaceholder}>
                      <Text style={styles.restaurantEmoji}>{item.emoji || '🍕'}</Text>
                    </View>
                  )}
                  {item.discount && (
                    <View style={styles.discountBadge}>
                      <Text style={styles.discountText}>{item.discount}% OFF</Text>
                    </View>
                  )}
                </View>

                {/* Info Section */}
                <View style={styles.restaurantInfo}>
                  <Text style={styles.restaurantName}>{item.name}</Text>
                  <Text style={styles.restaurantSupplier}>{item.supplierName || 'Restaurant'}</Text>
                  
                  {/* Tags */}
                  <View style={styles.tagsRow}>
                    {item.category && (
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>{item.category}</Text>
                      </View>
                    )}
                    {item.isVeg && (
                      <View style={[styles.tag, styles.vegTag]}>
                        <Text style={styles.vegText}>🌱 Veg</Text>
                      </View>
                    )}
                  </View>

                  {/* Bottom Row */}
                  <View style={styles.restaurantBottom}>
                    <View style={styles.leftInfo}>
                      <View style={styles.ratingChip}>
                        <Text style={styles.ratingText}>⭐ {item.rating}</Text>
                        <Text style={styles.reviewsText}>({item.reviews})</Text>
                      </View>
                      <View style={styles.deliveryChip}>
                        <Text style={styles.deliveryText}>⏱️ {item.deliveryTime || 30} min</Text>
                      </View>
                      <View style={styles.distanceChip}>
                        <Text style={styles.distanceText}>📍 {item.distance} km</Text>
                      </View>
                    </View>
                    <View style={styles.priceContainer}>
                      <Text style={styles.price}>₹{item.price}</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Bottom Spacer */}
        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PREMIUM_COLORS.background,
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
    fontSize: 18,
    color: PREMIUM_COLORS.textSecondary,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  topBar: {
    paddingTop: 60,
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    paddingBottom: 20,
    backgroundColor: PREMIUM_COLORS.cardBG,
  },
  welcomeSection: {
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 14,
    color: PREMIUM_COLORS.textSecondary,
    fontWeight: '400',
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: PREMIUM_COLORS.textPrimary,
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PREMIUM_COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: PREMIUM_SPACING.chipRadius,
    alignSelf: 'flex-start',
    maxWidth: PREMIUM_SPACING.locationChipSize.width,
  },
  locationIcon: {
    fontSize: 16,
    marginRight: 6,
  },
  locationText: {
    fontSize: 13,
    fontWeight: '600',
    color: PREMIUM_COLORS.textPrimary,
    flex: 1,
  },
  searchSection: {
    flexDirection: 'row',
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    marginTop: 16,
    marginBottom: 16,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    height: PREMIUM_SPACING.searchBarHeight,
    backgroundColor: PREMIUM_COLORS.cardBG,
    borderRadius: PREMIUM_SPACING.buttonRadius,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    ...PREMIUM_SHADOWS.light,
  },
  searchIcon: {
    fontSize: 20,
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: PREMIUM_COLORS.textPrimary,
    fontWeight: '400',
  },
  voiceButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voiceIcon: {
    fontSize: 18,
  },
  filterButton: {
    width: PREMIUM_SPACING.filterButtonSize,
    height: PREMIUM_SPACING.filterButtonSize,
    backgroundColor: PREMIUM_COLORS.cardBG,
    borderRadius: PREMIUM_SPACING.buttonRadius,
    justifyContent: 'center',
    alignItems: 'center',
    ...PREMIUM_SHADOWS.light,
  },
  filterIcon: {
    fontSize: 20,
  },
  liveTrackingCard: {
    marginHorizontal: PREMIUM_SPACING.globalMargin,
    marginBottom: 16,
    backgroundColor: PREMIUM_COLORS.cardBG,
    padding: PREMIUM_SPACING.componentPadding,
    borderRadius: PREMIUM_SPACING.cardRadius,
    borderLeftWidth: 4,
    borderLeftColor: PREMIUM_COLORS.primary,
    ...PREMIUM_SHADOWS.light,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FF3B30',
    marginRight: 6,
  },
  liveText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FF3B30',
    letterSpacing: 1,
  },
  liveTrackingText: {
    fontSize: 15,
    fontWeight: '600',
    color: PREMIUM_COLORS.textPrimary,
    marginBottom: 4,
  },
  closestRider: {
    fontSize: 13,
    color: PREMIUM_COLORS.textSecondary,
    fontWeight: '400',
  },
  categoriesSection: {
    marginBottom: 16,
  },
  categoriesContent: {
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    gap: 10,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PREMIUM_COLORS.cardBG,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: PREMIUM_SPACING.chipRadius,
    minWidth: PREMIUM_SPACING.categoryChipSize.width,
    height: PREMIUM_SPACING.categoryChipSize.height,
    ...PREMIUM_SHADOWS.light,
  },
  categoryChipActive: {
    backgroundColor: PREMIUM_COLORS.primary,
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '600',
    color: PREMIUM_COLORS.textPrimary,
  },
  categoryTextActive: {
    color: PREMIUM_COLORS.white,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: PREMIUM_COLORS.textPrimary,
  },
  sectionSubtitle: {
    fontSize: 14,
    fontWeight: '500',
    color: PREMIUM_COLORS.textSecondary,
  },
  offersContent: {
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    gap: 16,
  },
  offerCard: {
    width: PREMIUM_SPACING.offerCardSize.width,
    height: PREMIUM_SPACING.offerCardSize.height,
    borderRadius: PREMIUM_SPACING.cardRadius,
    overflow: 'hidden',
    ...PREMIUM_SHADOWS.medium,
  },
  offerGradient: {
    flex: 1,
    backgroundColor: PREMIUM_COLORS.primary,
    padding: PREMIUM_SPACING.componentPadding,
    justifyContent: 'space-between',
  },
  offerBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  offerBadgeText: {
    color: PREMIUM_COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },
  offerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: PREMIUM_COLORS.white,
    marginBottom: 4,
  },
  offerDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 8,
  },
  offerCodeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  offerCode: {
    fontSize: 12,
    fontWeight: '700',
    color: PREMIUM_COLORS.white,
  },
  restaurantCard: {
    marginHorizontal: PREMIUM_SPACING.globalMargin,
    marginBottom: 20,
    backgroundColor: PREMIUM_COLORS.cardBG,
    borderRadius: PREMIUM_SPACING.cardRadius,
    overflow: 'hidden',
    ...PREMIUM_SHADOWS.soft,
  },
  restaurantImageContainer: {
    width: '100%',
    height: PREMIUM_SPACING.cardImageHeight,
    position: 'relative',
  },
  restaurantImage: {
    width: '100%',
    height: '100%',
  },
  restaurantImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: PREMIUM_COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  restaurantEmoji: {
    fontSize: 80,
  },
  discountBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: PREMIUM_COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  discountText: {
    color: PREMIUM_COLORS.white,
    fontSize: 12,
    fontWeight: '700',
  },
  restaurantInfo: {
    padding: PREMIUM_SPACING.componentPadding,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '600',
    color: PREMIUM_COLORS.textPrimary,
    marginBottom: 4,
  },
  restaurantSupplier: {
    fontSize: 14,
    color: PREMIUM_COLORS.textSecondary,
    marginBottom: 10,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 12,
  },
  tag: {
    backgroundColor: PREMIUM_COLORS.background,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
    color: PREMIUM_COLORS.textSecondary,
  },
  vegTag: {
    backgroundColor: '#E8F5E9',
  },
  vegText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#2E7D32',
  },
  restaurantBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftInfo: {
    flexDirection: 'row',
    gap: 8,
    flex: 1,
  },
  ratingChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: '600',
    color: PREMIUM_COLORS.textPrimary,
    marginRight: 2,
  },
  reviewsText: {
    fontSize: 11,
    color: PREMIUM_COLORS.textSecondary,
  },
  deliveryChip: {
    backgroundColor: PREMIUM_COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  deliveryText: {
    fontSize: 12,
    fontWeight: '500',
    color: PREMIUM_COLORS.textSecondary,
  },
  distanceChip: {
    backgroundColor: PREMIUM_COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  distanceText: {
    fontSize: 12,
    fontWeight: '500',
    color: PREMIUM_COLORS.textSecondary,
  },
  priceContainer: {
    marginLeft: 8,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: PREMIUM_COLORS.primary,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 60,
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
  },
  emptyEmoji: {
    fontSize: 80,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: PREMIUM_COLORS.textPrimary,
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: PREMIUM_COLORS.textSecondary,
  },
  bottomSpacer: {
    height: 40,
  },
});
