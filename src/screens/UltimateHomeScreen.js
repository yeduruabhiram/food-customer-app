import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Platform, 
  Image 
} from 'react-native';
import * as Location from 'expo-location';
import { collection, getDocs, query, where, orderBy, limit } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { useStore } from '../store/useStore';
import { PREMIUM_COLORS, PREMIUM_SPACING, PREMIUM_SHADOWS } from '../constants/premiumTheme';

export default function UltimateHomeScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [address, setAddress] = useState('Getting location...');
  const [userName, setUserName] = useState('Guest');
  const [foodItems, setFoodItems] = useState([]);
  const [offers, setOffers] = useState([]);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [activeOrders] = useState(52);
  
  const user = useStore(state => state.user);
  const cart = useStore(state => state.cart);

  const categories = [
    { id: 'all', name: 'All', icon: '🍽️' },
    { id: 'pizza', name: 'Pizza', icon: '🍕' },
    { id: 'biryani', name: 'Biryani', icon: '🍛' },
    { id: 'desserts', name: 'Desserts', icon: '🍰' },
    { id: 'veg', name: 'Pure Veg', icon: '🥗' },
    { id: 'chinese', name: 'Chinese', icon: '🥡' },
  ];

  useEffect(() => {
    fetchData();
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
      setAddress(Platform.OS === 'web' ? 'Mumbai, Maharashtra' : 'Unable to get location');
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      await Promise.all([fetchFoodItems(), fetchOffers(), fetchRecentOrders()]);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const fetchFoodItems = async () => {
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
  };

  const fetchOffers = async () => {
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
  };

  const fetchRecentOrders = async () => {
    try {
      const userId = auth.currentUser?.uid;
      if (!userId) return;

      const ordersQuery = query(
        collection(db, 'orders'),
        where('userId', '==', userId),
        where('status', '==', 'completed'),
        orderBy('createdAt', 'desc'),
        limit(5)
      );
      const ordersSnapshot = await getDocs(ordersQuery);
      const ordersData = ordersSnapshot.docs.map(doc => doc.data());
      
      // Extract unique items from recent orders
      const recentItems = [];
      ordersData.forEach(order => {
        if (order.items && order.items.length > 0) {
          order.items.forEach(item => {
            if (!recentItems.find(i => i.id === item.id)) {
              recentItems.push(item);
            }
          });
        }
      });
      setRecentOrders(recentItems.slice(0, 5));
    } catch (error) {
      console.error('Error fetching recent orders:', error);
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
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.welcomeText}>Welcome back,</Text>
          <Text style={styles.userName}>{userName} 👋</Text>
        </View>

        {/* Location Chip */}
        <View style={styles.locationContainer}>
          <TouchableOpacity style={styles.locationChip}>
            <Text style={styles.locationIcon}>📍</Text>
            <Text style={styles.locationText} numberOfLines={1}>{address}</Text>
          </TouchableOpacity>
        </View>

        {/* Search Area */}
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

        {/* Live Delivery Zone */}
        <View style={styles.liveDeliveryCard}>
          <View style={styles.liveHeader}>
            <View style={styles.liveIndicator}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
            <Text style={styles.fireEmoji}>🔥</Text>
          </View>
          <Text style={styles.liveMainText}>{activeOrders} active riders near you</Text>
          <Text style={styles.liveSubText}>Closest partner: 2.3 km away</Text>
        </View>

        {/* Category Chips */}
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

        {/* Quick Reorder Section */}
        {recentOrders.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>⚡ Quick Reorder</Text>
            <ScrollView 
              horizontal 
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.reorderContent}
            >
              {recentOrders.map((item, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.reorderCard}
                  onPress={() => handleFoodPress(item)}
                >
                  {item.imageUrl ? (
                    <Image 
                      source={{ uri: item.imageUrl }} 
                      style={styles.reorderImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={styles.reorderPlaceholder}>
                      <Text style={styles.reorderEmoji}>{item.emoji || '🍕'}</Text>
                    </View>
                  )}
                  <Text style={styles.reorderName} numberOfLines={2}>{item.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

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
                  style={styles.offerCard}
                  activeOpacity={0.9}
                >
                  <View style={[
                    styles.offerGradient,
                    index % 2 === 0 ? styles.gradientOrange : styles.gradientYellow
                  ]}>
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
            <Text style={styles.sectionCount}>{filteredItems.length} restaurants</Text>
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
                {/* Image Section (65% height) */}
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

                {/* Info Section (35% height) */}
                <View style={styles.restaurantInfo}>
                  <Text style={styles.restaurantName}>{item.name}</Text>
                  
                  {/* Tags */}
                  <View style={styles.tagsRow}>
                    {item.category && (
                      <View style={styles.tag}>
                        <Text style={styles.tagText}>{item.category}</Text>
                      </View>
                    )}
                    {item.isVeg && (
                      <View style={[styles.tag, styles.vegTag]}>
                        <Text style={styles.vegText}>🌱</Text>
                      </View>
                    )}
                  </View>

                  {/* Bottom Row with Chips */}
                  <View style={styles.restaurantBottom}>
                    <View style={styles.chipsRow}>
                      <View style={styles.ratingChip}>
                        <Text style={styles.chipText}>⭐ {item.rating}</Text>
                      </View>
                      <View style={styles.timeChip}>
                        <Text style={styles.chipText}>⏱ {item.deliveryTime || 30}m</Text>
                      </View>
                      <View style={styles.distanceChip}>
                        <Text style={styles.chipText}>📍 {item.distance}km</Text>
                      </View>
                    </View>
                    <Text style={styles.price}>₹{item.price}</Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Bottom Spacer for Footer */}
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
    fontSize: 16,
    color: PREMIUM_COLORS.textSecondary,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    paddingBottom: 12,
    backgroundColor: PREMIUM_COLORS.cardBG,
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
  locationContainer: {
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    paddingBottom: 16,
    backgroundColor: PREMIUM_COLORS.cardBG,
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PREMIUM_COLORS.background,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: PREMIUM_SPACING.locationChipRadius,
    ...PREMIUM_SHADOWS.light,
  },
  locationIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  locationText: {
    fontSize: 14,
    fontWeight: '500',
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
    fontSize: 14,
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
  liveDeliveryCard: {
    marginHorizontal: PREMIUM_SPACING.globalMargin,
    marginBottom: 20,
    backgroundColor: PREMIUM_COLORS.cardBG,
    padding: 16,
    borderRadius: PREMIUM_SPACING.cardRadius,
    ...PREMIUM_SHADOWS.light,
  },
  liveHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  liveIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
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
  fireEmoji: {
    fontSize: 20,
  },
  liveMainText: {
    fontSize: 16,
    fontWeight: '600',
    color: PREMIUM_COLORS.textPrimary,
    marginBottom: 4,
  },
  liveSubText: {
    fontSize: 14,
    color: PREMIUM_COLORS.textSecondary,
    fontWeight: '400',
  },
  categoriesSection: {
    marginBottom: 20,
  },
  categoriesContent: {
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    gap: 10,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: PREMIUM_COLORS.cardBG,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: PREMIUM_SPACING.chipRadius,
    minWidth: PREMIUM_SPACING.categoryChipSize.width,
    height: PREMIUM_SPACING.categoryChipSize.height,
    borderWidth: 1,
    borderColor: PREMIUM_COLORS.border,
  },
  categoryChipActive: {
    backgroundColor: PREMIUM_COLORS.primary,
    borderColor: PREMIUM_COLORS.primary,
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: PREMIUM_COLORS.textPrimary,
  },
  categoryTextActive: {
    color: PREMIUM_COLORS.white,
  },
  section: {
    marginBottom: PREMIUM_SPACING.sectionSpacing,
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
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    marginBottom: 16,
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: '500',
    color: PREMIUM_COLORS.textSecondary,
  },
  reorderContent: {
    paddingHorizontal: PREMIUM_SPACING.globalMargin,
    gap: 12,
  },
  reorderCard: {
    width: PREMIUM_SPACING.quickReorderSize.width,
    height: PREMIUM_SPACING.quickReorderSize.height + 30,
    backgroundColor: PREMIUM_COLORS.cardBG,
    borderRadius: 16,
    overflow: 'hidden',
    ...PREMIUM_SHADOWS.light,
  },
  reorderImage: {
    width: '100%',
    height: PREMIUM_SPACING.quickReorderSize.height,
  },
  reorderPlaceholder: {
    width: '100%',
    height: PREMIUM_SPACING.quickReorderSize.height,
    backgroundColor: PREMIUM_COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  reorderEmoji: {
    fontSize: 50,
  },
  reorderName: {
    fontSize: 12,
    fontWeight: '500',
    color: PREMIUM_COLORS.textPrimary,
    padding: 8,
    textAlign: 'center',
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
    padding: 16,
    justifyContent: 'space-between',
  },
  gradientOrange: {
    backgroundColor: PREMIUM_COLORS.primary,
  },
  gradientYellow: {
    backgroundColor: PREMIUM_COLORS.secondary,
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
    fontSize: 16,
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
    height: PREMIUM_SPACING.restaurantCardHeight,
    ...PREMIUM_SHADOWS.card,
  },
  restaurantImageContainer: {
    width: '100%',
    height: '65%',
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
    padding: 16,
    height: '35%',
    justifyContent: 'space-between',
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '600',
    color: PREMIUM_COLORS.textPrimary,
    marginBottom: 6,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  tag: {
    backgroundColor: PREMIUM_COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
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
  },
  restaurantBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chipsRow: {
    flexDirection: 'row',
    gap: 6,
    flex: 1,
  },
  ratingChip: {
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  timeChip: {
    backgroundColor: PREMIUM_COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  distanceChip: {
    backgroundColor: PREMIUM_COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
    color: PREMIUM_COLORS.textPrimary,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: PREMIUM_COLORS.primary,
    marginLeft: 8,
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
