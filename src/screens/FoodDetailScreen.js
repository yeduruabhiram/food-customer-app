import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { useStore } from '../store/useStore';

export default function FoodDetailScreen({ route, navigation }) {
  const { item } = route.params;
  const [quantity, setQuantity] = useState(1);
  const [similarItems, setSimilarItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const addToCart = useStore(state => state.addToCart);

  useEffect(() => {
    fetchSimilarItems();
  }, []);

  const fetchSimilarItems = async () => {
    try {
      const foodItemsSnapshot = await getDocs(collection(db, 'foodItems'));
      const items = foodItemsSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .filter(foodItem => foodItem.id !== item.id); // Exclude current item
      
      setSimilarItems(items);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching similar items:', error);
      setLoading(false);
    }
  };

  const handleOrderNow = () => {
    // Add to cart
    for (let i = 0; i < quantity; i++) {
      addToCart(item);
    }
    // Navigate to address screen
    navigation.navigate('DeliveryAddress', { 
      item, 
      quantity,
      totalAmount: item.price * quantity 
    });
  };

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(item);
    }
    alert('Added to cart!');
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Food Image */}
        <View style={styles.imageContainer}>
          {item.imageUrl ? (
            <Image 
              source={{ uri: item.imageUrl }} 
              style={styles.foodImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.foodEmoji}>{item.emoji || '🍕'}</Text>
          )}
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backIcon}>←</Text>
          </TouchableOpacity>
        </View>

        {/* Food Details */}
        <View style={styles.detailsContainer}>
          <View style={styles.header}>
            <View style={styles.headerLeft}>
              <Text style={styles.foodName}>{item.name}</Text>
              <Text style={styles.restaurantName}>{item.supplierName || 'Restaurant'}</Text>
            </View>
            <View style={styles.ratingBadge}>
              <Text style={styles.ratingText}>⭐ {item.rating || 4.5}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoBadge}>
              <Text style={styles.infoIcon}>⏱️</Text>
              <Text style={styles.infoText}>{item.deliveryTime || 30} mins</Text>
            </View>
            <View style={styles.infoBadge}>
              <Text style={styles.infoIcon}>📍</Text>
              <Text style={styles.infoText}>{item.distance || '2.5'} km</Text>
            </View>
            <View style={styles.infoBadge}>
              <Text style={styles.infoIcon}>🏷️</Text>
              <Text style={styles.infoText}>{item.category}</Text>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>
              {item.description || 'Delicious food item prepared with fresh ingredients.'}
            </Text>
          </View>

          {item.ingredients && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Ingredients</Text>
              <Text style={styles.ingredients}>{item.ingredients}</Text>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Quantity</Text>
            <View style={styles.quantityContainer}>
              <TouchableOpacity 
                style={styles.quantityButton}
                onPress={() => setQuantity(Math.max(1, quantity - 1))}
              >
                <Text style={styles.quantityButtonText}>-</Text>
              </TouchableOpacity>
              <Text style={styles.quantityText}>{quantity}</Text>
              <TouchableOpacity 
                style={styles.quantityButton}
                onPress={() => setQuantity(quantity + 1)}
              >
                <Text style={styles.quantityButtonText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.priceSection}>
            <View>
              <Text style={styles.priceLabel}>Total Price</Text>
              <Text style={styles.price}>₹{item.price * quantity}</Text>
            </View>
          </View>

          {/* Similar Items Section */}
          {similarItems.length > 0 && (
            <View style={styles.similarSection}>
              <Text style={styles.similarTitle}>More Items Available</Text>
              <ScrollView 
                horizontal 
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.similarScrollContent}
              >
                {similarItems.map((foodItem, index) => {
                  const isCircle = index % 2 === 1;
                  return (
                    <TouchableOpacity
                      key={foodItem.id}
                      style={styles.similarCard}
                      onPress={() => {
                        navigation.replace('FoodDetail', { item: foodItem });
                      }}
                    >
                      <View style={[
                        styles.similarImage,
                        isCircle && styles.similarImageCircle
                      ]}>
                        {foodItem.imageUrl ? (
                          <Image 
                            source={{ uri: foodItem.imageUrl }} 
                            style={[styles.similarImageContent, isCircle && styles.similarImageCircle]}
                            resizeMode="cover"
                          />
                        ) : (
                          <Text style={styles.similarEmoji}>{foodItem.emoji}</Text>
                        )}
                      </View>
                      <Text style={styles.similarName} numberOfLines={1}>
                        {foodItem.name}
                      </Text>
                      <Text style={styles.similarPrice}>₹{foodItem.price}</Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Bottom Action Buttons */}
      <View style={styles.bottomBar}>
        <TouchableOpacity 
          style={[styles.actionButton, styles.addToCartButton]}
          onPress={handleAddToCart}
        >
          <Text style={styles.addToCartText}>Add to Cart</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.actionButton, styles.orderButton]}
          onPress={handleOrderNow}
        >
          <Text style={styles.orderButtonText}>Order Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContent: {
    paddingBottom: 120,
  },
  imageContainer: {
    width: '100%',
    height: 400,
    backgroundColor: COLORS.lightGrey,
    position: 'relative',
  },
  foodImage: {
    width: '100%',
    height: '100%',
  },
  foodEmoji: {
    fontSize: 180,
    textAlign: 'center',
    marginTop: 100,
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  backIcon: {
    fontSize: 28,
    color: COLORS.black,
  },
  detailsContainer: {
    padding: SIZES.padding,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerLeft: {
    flex: 1,
  },
  foodName: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 8,
  },
  restaurantName: {
    fontSize: 32,
    color: COLORS.grey,
  },
  ratingBadge: {
    backgroundColor: '#FFF8E1',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  ratingText: {
    fontSize: 28,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 30,
  },
  infoBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.lightGrey,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  infoIcon: {
    fontSize: 24,
  },
  infoText: {
    fontSize: 26,
    color: COLORS.black,
    fontWeight: '500',
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 12,
  },
  description: {
    fontSize: 30,
    color: COLORS.grey,
    lineHeight: 42,
  },
  ingredients: {
    fontSize: 28,
    color: COLORS.grey,
    lineHeight: 40,
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
  },
  quantityButton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  quantityText: {
    fontSize: 40,
    fontWeight: 'bold',
    color: COLORS.black,
    minWidth: 60,
    textAlign: 'center',
  },
  priceSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
  },
  priceLabel: {
    fontSize: 28,
    color: COLORS.grey,
    marginBottom: 8,
  },
  price: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  bottomBar: {
    flexDirection: 'row',
    padding: SIZES.padding,
    gap: 16,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    backgroundColor: COLORS.white,
  },
  actionButton: {
    flex: 1,
    height: SIZES.buttonHeight,
    borderRadius: SIZES.buttonRadius,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  addToCartButton: {
    backgroundColor: COLORS.white,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  addToCartText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  orderButton: {
    backgroundColor: COLORS.primary,
  },
  orderButtonText: {
    fontSize: 34,
    fontWeight: 'bold',
    color: COLORS.white,
  },
  similarSection: {
    marginTop: 40,
    marginBottom: 20,
  },
  similarTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 20,
  },
  similarScrollContent: {
    paddingRight: 20,
  },
  similarCard: {
    width: 180,
    marginRight: 16,
    backgroundColor: COLORS.white,
    borderRadius: 16,
    padding: 12,
    ...SHADOWS.small,
  },
  similarImage: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: COLORS.lightGrey,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    overflow: 'hidden',
  },
  similarImageCircle: {
    borderRadius: 1000,
  },
  similarImageContent: {
    width: '100%',
    height: '100%',
  },
  similarEmoji: {
    fontSize: 60,
  },
  similarName: {
    fontSize: 24,
    fontWeight: '600',
    color: COLORS.black,
    marginBottom: 6,
  },
  similarPrice: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
});
