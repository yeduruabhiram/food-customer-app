import { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  Dimensions,
  StatusBar 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import * as Location from 'expo-location';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useStore } from '../store/useStore';

const { width } = Dimensions.get('window');

// Modern Color Palette
const COLORS = {
  primary: '#FC8019',
  primaryLight: '#FFE5D3',
  background: '#FFFFFF',
  surface: '#F8F8F8',
  text: '#282C3F',
  textLight: '#686B78',
  textMuted: '#93959F',
  border: '#E9E9EB',
  success: '#48C479',
  rating: '#FFC107',
  white: '#FFFFFF',
};

export default function NewHomeScreen({ navigation }) {
  const [location, setLocation] = useState('Fetching location...');
  const [foodItems, setFoodItems] = useState([]);
  const [allFoodItems, setAllFoodItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [offers, setOffers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);
  
  const user = useStore(state => state.user);
  const addToCart = useStore(state => state.addToCart);
  
  const userName = user?.name || user?.email?.split('@')[0] || 'Guest';

  useEffect(() => {
    getLocation();
    fetchData();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFoodItems(allFoodItems);
    } else {
      const filtered = allFoodItems.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFoodItems(filtered);
    }
  }, [searchQuery, allFoodItems]);

  const getLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
        const [addr] = await Location.reverseGeocodeAsync({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        const area = addr.district || addr.subregion || addr.city || 'Your Location';
        setLocation(area);
      }
    } catch (error) {
      setLocation('Mumbai, Maharashtra');
    }
  };

  const fetchData = async () => {
    try {
      const foodQuery = query(collection(db, 'foodItems'), where('available', '==', true));
      const foodSnapshot = await getDocs(foodQuery);
      const foodData = foodSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setFoodItems(foodData);
      setAllFoodItems(foodData);
      
      setCategories([
        { id: 1, name: 'Pizza', icon: 'pizza', color: '#FFE5D3' },
        { id: 2, name: 'Burger', icon: 'hamburger', color: '#FFE8CC' },
        { id: 3, name: 'Sushi', icon: 'food-variant', color: '#FFD6E8' },
        { id: 4, name: 'Dessert', icon: 'ice-cream', color: '#E8F5E9' },
        { id: 5, name: 'Drinks', icon: 'cup', color: '#E3F2FD' },
        { id: 6, name: 'Salad', icon: 'food-apple', color: '#F3E5F5' },
        { id: 7, name: 'Noodles', icon: 'noodles', color: '#FFF9C4' },
        { id: 8, name: 'More', icon: 'dots-horizontal', color: '#F5F5F5' },
      ]);
      
      setOffers([
        { id: 1, title: '60% OFF', subtitle: 'Up to ₹120', gradient: ['#FF6B6B', '#FF5252'] },
        { id: 2, title: 'FREE DELIVERY', subtitle: 'On orders ₹199+', gradient: ['#48C479', '#3DB86A'] },
        { id: 3, title: '₹100 OFF', subtitle: 'Use SAVE100', gradient: ['#5C6BC0', '#3F51B5'] },
      ]);
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const renderOfferCard = (offer) => (
    <TouchableOpacity key={offer.id} style={styles.offerCard} activeOpacity={0.8}>
      <LinearGradient colors={offer.gradient} style={styles.offerGradient}>
        <View style={styles.offerContent}>
          <Text style={styles.offerTitle}>{offer.title}</Text>
          <Text style={styles.offerSubtitle}>{offer.subtitle}</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color="rgba(255,255,255,0.8)" />
      </LinearGradient>
    </TouchableOpacity>
  );

  const renderCategory = (cat) => (
    <TouchableOpacity key={cat.id} style={styles.categoryItem}>
      <View style={[styles.categoryIcon, { backgroundColor: cat.color }]}>
        <MaterialCommunityIcons name={cat.icon} size={28} color={COLORS.primary} />
      </View>
      <Text style={styles.categoryName}>{cat.name}</Text>
    </TouchableOpacity>
  );

  const renderFoodCard = (item) => (
    <TouchableOpacity
      key={item.id}
      style={styles.foodCard}
      onPress={() => navigation.navigate('FoodDetail', { item })}
      activeOpacity={0.95}
    >
      <View style={styles.foodImageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.foodImage} />
        ) : (
          <View style={styles.foodImagePlaceholder}>
            <Text style={styles.foodEmoji}>{item.emoji || '🍽️'}</Text>
          </View>
        )}
        <TouchableOpacity style={styles.favoriteBtn}>
          <Ionicons name="heart-outline" size={18} color={COLORS.white} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.foodInfo}>
        <Text style={styles.foodName} numberOfLines={1}>{item.name}</Text>
        
        <View style={styles.foodMeta}>
          <View style={styles.ratingBadge}>
            <Ionicons name="star" size={10} color={COLORS.white} />
            <Text style={styles.ratingText}>{item.rating || '4.5'}</Text>
          </View>
          <Text style={styles.foodTime}>• 25-30 min</Text>
        </View>
        
        <Text style={styles.foodDesc} numberOfLines={1}>
          {item.description || 'Delicious food'}
        </Text>
        
        <View style={styles.foodFooter}>
          <Text style={styles.foodPrice}>₹{item.price}</Text>
          <TouchableOpacity 
            style={styles.addBtn}
            onPress={(e) => {
              e.stopPropagation();
              addToCart(item);
            }}
          >
            <Text style={styles.addBtnText}>ADD</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      {/* Header */}
      <View style={styles.header}>
        {!showSearch ? (
          <>
            <TouchableOpacity style={styles.locationContainer} onPress={getLocation}>
              <Ionicons name="location-sharp" size={22} color={COLORS.primary} />
              <View style={styles.locationTextContainer}>
                <Text style={styles.locationLabel}>Deliver to</Text>
                <View style={styles.locationRow}>
                  <Text style={styles.locationText} numberOfLines={1}>{location}</Text>
                  <Ionicons name="chevron-down" size={16} color={COLORS.text} />
                </View>
              </View>
            </TouchableOpacity>
            
            <View style={styles.headerIcons}>
              <TouchableOpacity 
                style={styles.headerIconBtn}
                onPress={() => setShowSearch(true)}
              >
                <Ionicons name="search" size={22} color={COLORS.text} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerIconBtn}>
                <Ionicons name="notifications-outline" size={22} color={COLORS.text} />
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View style={styles.searchContainer}>
            <TouchableOpacity 
              style={styles.searchBackBtn}
              onPress={() => {
                setShowSearch(false);
                setSearchQuery('');
              }}
            >
              <Ionicons name="arrow-back" size={22} color={COLORS.text} />
            </TouchableOpacity>
            <View style={styles.searchInputContainer}>
              <Ionicons name="search" size={20} color={COLORS.textMuted} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search for dishes, restaurants..."
                placeholderTextColor={COLORS.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus
              />
              {searchQuery.length > 0 && (
                <TouchableOpacity onPress={() => setSearchQuery('')}>
                  <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </View>

      {/* Welcome Banner */}
      {!showSearch && (
        <View style={styles.welcomeBanner}>
          <Text style={styles.welcomeText}>Welcome back, {userName}! 👋</Text>
          <Text style={styles.welcomeSubtext}>What would you like to eat today?</Text>
        </View>
      )}

      <ScrollView 
        style={styles.content} 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Search Results */}
        {showSearch && searchQuery.length > 0 && (
          <View style={styles.searchResults}>
            <Text style={styles.searchResultsText}>
              {foodItems.length} results for "{searchQuery}"
            </Text>
          </View>
        )}

        {/* Offers Section */}
        {!showSearch && (
          <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Offers for you</Text>
            <TouchableOpacity>
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.offersScroll}
          >
            {offers.map(renderOfferCard)}
          </ScrollView>
        </View>
        )}

        {/* Categories - 4 per row */}
        {!showSearch && (
          <View style={styles.section}>
          <Text style={styles.sectionTitle}>What's on your mind?</Text>
          <View style={styles.categoriesGrid}>
            {categories.map(renderCategory)}
          </View>
        </View>
        )}

        {/* Divider */}
        {!showSearch && <View style={styles.divider} />}

        {/* Food Items */}
        <View style={styles.section}>
          {!showSearch && (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Top picks for you</Text>
              <TouchableOpacity>
                <Text style={styles.seeAll}>See all</Text>
              </TouchableOpacity>
            </View>
          )}
          <View style={styles.foodGrid}>
            {foodItems.length > 0 ? (
              foodItems.map(renderFoodCard)
            ) : (
              <View style={styles.noResults}>
                <Ionicons name="search-outline" size={60} color={COLORS.textMuted} />
                <Text style={styles.noResultsText}>No items found</Text>
                <Text style={styles.noResultsSubtext}>Try searching for something else</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        <TouchableOpacity style={styles.navItem}>
          <Ionicons name="home" size={24} color={COLORS.primary} />
          <Text style={[styles.navLabel, styles.navLabelActive]}>Home</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Orders')}>
          <MaterialCommunityIcons name="food" size={24} color={COLORS.textMuted} />
          <Text style={styles.navLabel}>Food</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Cart')}>
          <Ionicons name="cart-outline" size={24} color={COLORS.textMuted} />
          <Text style={styles.navLabel}>Cart</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.navItem} onPress={() => navigation.navigate('Profile')}>
          <Ionicons name="person-outline" size={24} color={COLORS.textMuted} />
          <Text style={styles.navLabel}>Account</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  
  // HEADER
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.background,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  locationTextContainer: {
    marginLeft: 8,
    flex: 1,
  },
  locationLabel: {
    fontSize: 11,
    color: COLORS.textMuted,
    fontWeight: '400',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 2,
  },
  locationText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginRight: 4,
  },
  headerIcons: {
    flexDirection: 'row',
    gap: 8,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  searchBackBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.text,
  },
  
  // WELCOME BANNER
  welcomeBanner: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  welcomeText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  welcomeSubtext: {
    fontSize: 13,
    color: COLORS.textLight,
    fontWeight: '400',
  },
  
  // SEARCH RESULTS
  searchResults: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: COLORS.surface,
  },
  searchResultsText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textLight,
  },
  noResults: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  noResultsText: {
    fontSize: 18,
    fontWeight: '600',
    color: COLORS.text,
    marginTop: 16,
  },
  noResultsSubtext: {
    fontSize: 14,
    color: COLORS.textLight,
    marginTop: 4,
  },
  
  // CONTENT
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 20,
  },
  section: {
    marginTop: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  seeAll: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  
  // OFFERS
  offersScroll: {
    paddingHorizontal: 16,
  },
  offerCard: {
    width: width * 0.7,
    height: 100,
    marginRight: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  offerGradient: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  offerContent: {
    flex: 1,
  },
  offerTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.white,
    marginBottom: 4,
  },
  offerSubtitle: {
    fontSize: 13,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.9)',
  },
  
  // CATEGORIES - 4 per row
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
  },
  categoryItem: {
    width: (width - 32) / 4,
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.text,
    textAlign: 'center',
  },
  
  // DIVIDER
  divider: {
    height: 8,
    backgroundColor: COLORS.surface,
    marginTop: 20,
  },
  
  // FOOD GRID - 2 per row (optimized spacing)
  foodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
    justifyContent: 'space-between',
  },
  foodCard: {
    width: (width - 32) / 2,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  foodImageContainer: {
    width: '100%',
    height: 140,
    position: 'relative',
  },
  foodImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  foodImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  foodEmoji: {
    fontSize: 48,
  },
  favoriteBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  foodInfo: {
    padding: 10,
  },
  foodName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  foodMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.success,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 4,
    gap: 2,
  },
  ratingText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.white,
  },
  foodTime: {
    fontSize: 11,
    color: COLORS.textLight,
    marginLeft: 4,
  },
  foodDesc: {
    fontSize: 12,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  foodFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  foodPrice: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 6,
  },
  addBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  
  // BOTTOM NAV
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingBottom: 4,
  },
  navItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.textMuted,
    marginTop: 4,
  },
  navLabelActive: {
    color: COLORS.primary,
    fontWeight: '600',
  },
});
