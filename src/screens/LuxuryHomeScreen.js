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
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useStore } from '../store/useStore';

// Ultra-Premium Color Palette
const LUXURY = {
  background: '#F8F9FC',
  cardBG: '#FFFFFF',
  primary: '#FF8C00',
  secondary: '#FFA200',
  accent: '#FFD65A',
  textPrimary: '#1A1A1A',
  textSecondary: '#6D6D72',
  border: '#ECECEE',
  footerActive: '#FF8C00',
  footerInactive: '#A1A1A4',
};

export default function LuxuryHomeScreen({ navigation }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [address, setAddress] = useState('Getting location...');
  const [userName, setUserName] = useState('Guest');
  const [foodItems, setFoodItems] = useState([]);
  const [offers, setOffers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  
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
      await Promise.all([fetchFoodItems(), fetchOffers()]);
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
        <Text style={styles.loadingText}>Loading...</Text>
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
          <TouchableOpacity style={styles.locationChip}>
            <Text style={styles.locationIcon}>📍</Text>
            <Text style={styles.locationText} numberOfLines={1}>{address}</Text>
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchSection}>
          <View style={styles.searchBar}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={styles.searchInput}
              placeholder="Search for food..."
              placeholderTextColor={LUXURY.textSecondary}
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
                    <View style={styles.offerTop}>
                      <View style={styles.offerBadge}>
                        <Text style={styles.offerBadgeText}>{offer.discountPercent}%</Text>
                        <Text style={styles.offerBadgeLabel}>OFF</Text>
                      </View>
                    </View>
                    <View style={styles.offerBottom}>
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
            <Text style={styles.sectionCount}>{filteredItems.length} places</Text>
          </View>

          {filteredItems.length === 0 ? (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🍽️</Text>
              <Text style={styles.emptyText}>No food items available</Text>
            </View>
          ) : (
            filteredItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={styles.restaurantCard}
                onPress={() => handleFoodPress(item)}
                activeOpacity={0.95}
              >
                {/* Image Section (70% height) */}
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

                {/* Info Section (30% height) */}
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
                      <View style={styles.vegTag}>
                        <Text style={styles.vegText}>🌱</Text>
                      </View>
                    )}
                  </View>

                  {/* Bottom Row */}
                  <View style={styles.restaurantBottom}>
                    <View style={styles.metaChips}>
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

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: LUXURY.background,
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
    color: LUXURY.textSecondary,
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
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: LUXURY.cardBG,
  },
  welcomeText: {
    fontSize: 14,
    color: LUXURY.textSecondary,
    fontWeight: '400',
    marginBottom: 4,
  },
  userName: {
    fontSize: 26,
    fontWeight: '700',
    color: LUXURY.textPrimary,
    marginBottom: 16,
  },
  locationChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: LUXURY.background,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    alignSelf: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  locationIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  locationText: {
    fontSize: 14,
    fontWeight: '600',
    color: LUXURY.textPrimary,
    maxWidth: 200,
  },
  searchSection: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 20,
    gap: 12,
  },
  searchBar: {
    flex: 1,
    height: 54,
    backgroundColor: LUXURY.cardBG,
    borderRadius: 27,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  searchIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: LUXURY.textPrimary,
    fontWeight: '400',
  },
  voiceButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  voiceIcon: {
    fontSize: 26,
  },
  filterButton: {
    width: 54,
    height: 54,
    backgroundColor: LUXURY.cardBG,
    borderRadius: 27,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  filterIcon: {
    fontSize: 24,
  },
  categoriesSection: {
    marginBottom: 24,
  },
  categoriesContent: {
    paddingHorizontal: 20,
    gap: 10,
  },
  categoryChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: LUXURY.cardBG,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    minWidth: 110,
    height: 40,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  categoryChipActive: {
    backgroundColor: LUXURY.primary,
  },
  categoryIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  categoryText: {
    fontSize: 14,
    fontWeight: '500',
    color: LUXURY.textPrimary,
  },
  categoryTextActive: {
    color: LUXURY.cardBG,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: LUXURY.textPrimary,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: '500',
    color: LUXURY.textSecondary,
  },
  offersContent: {
    paddingHorizontal: 20,
    gap: 16,
  },
  offerCard: {
    width: 300,
    height: 160,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
  },
  offerGradient: {
    flex: 1,
    padding: 20,
    justifyContent: 'space-between',
  },
  gradientOrange: {
    backgroundColor: LUXURY.primary,
  },
  gradientYellow: {
    backgroundColor: LUXURY.secondary,
  },
  offerTop: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  offerBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    alignItems: 'center',
  },
  offerBadgeText: {
    color: LUXURY.cardBG,
    fontSize: 24,
    fontWeight: '700',
    lineHeight: 24,
  },
  offerBadgeLabel: {
    color: LUXURY.cardBG,
    fontSize: 11,
    fontWeight: '600',
  },
  offerBottom: {
    gap: 6,
  },
  offerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: LUXURY.cardBG,
  },
  offerDescription: {
    fontSize: 13,
    color: 'rgba(255, 255, 255, 0.9)',
    fontWeight: '400',
  },
  offerCodeContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: 'flex-start',
    marginTop: 4,
  },
  offerCode: {
    fontSize: 12,
    fontWeight: '700',
    color: LUXURY.cardBG,
  },
  restaurantCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: LUXURY.cardBG,
    borderRadius: 24,
    overflow: 'hidden',
    height: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.08,
    shadowRadius: 20,
    elevation: 8,
  },
  restaurantImageContainer: {
    width: '100%',
    height: '70%',
    position: 'relative',
  },
  restaurantImage: {
    width: '100%',
    height: '100%',
  },
  restaurantImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: LUXURY.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  restaurantEmoji: {
    fontSize: 90,
  },
  discountBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: LUXURY.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 14,
  },
  discountText: {
    color: LUXURY.cardBG,
    fontSize: 13,
    fontWeight: '700',
  },
  restaurantInfo: {
    padding: 16,
    height: '30%',
    justifyContent: 'space-between',
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '600',
    color: LUXURY.textPrimary,
    marginBottom: 6,
  },
  tagsRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 8,
  },
  tag: {
    backgroundColor: LUXURY.background,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
    color: LUXURY.textSecondary,
  },
  vegTag: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  vegText: {
    fontSize: 12,
  },
  restaurantBottom: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metaChips: {
    flexDirection: 'row',
    gap: 6,
    flex: 1,
  },
  ratingChip: {
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  timeChip: {
    backgroundColor: LUXURY.background,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  distanceChip: {
    backgroundColor: LUXURY.background,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '500',
    color: LUXURY.textPrimary,
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: LUXURY.primary,
    marginLeft: 12,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 80,
    paddingHorizontal: 20,
  },
  emptyEmoji: {
    fontSize: 90,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: LUXURY.textPrimary,
  },
  bottomSpacer: {
    height: 40,
  },
});
