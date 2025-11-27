import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, StatusBar, Dimensions, Modal, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useStore } from '../store/useStore';

const { width } = Dimensions.get('window');

// Available Coupons
const COUPONS = [
  { code: 'FIRST60', discount: 60, minOrder: 0, maxDiscount: 120, description: '60% off on first order' },
  { code: 'SAVE100', discount: 100, minOrder: 299, maxDiscount: 100, description: '₹100 off on orders above ₹299' },
  { code: 'FREEDEL', discount: 0, minOrder: 199, maxDiscount: 0, description: 'Free delivery on orders above ₹199', freeDelivery: true },
  { code: 'FLAT50', discount: 50, minOrder: 199, maxDiscount: 50, description: '₹50 off on orders above ₹199' },
];

const COLORS = {
  primary: '#FC8019',
  primaryLight: '#FFE5D3',
  background: '#F8F8F8',
  white: '#FFFFFF',
  text: '#282C3F',
  textLight: '#686B78',
  textMuted: '#93959F',
  border: '#E9E9EB',
  success: '#48C479',
  danger: '#FF5252',
  warning: '#FFC107',
};

export default function CartScreen({ navigation }) {
  const cart = useStore(state => state.cart);
  const updateQuantity = useStore(state => state.updateQuantity);
  const removeFromCart = useStore(state => state.removeFromCart);
  const clearCart = useStore(state => state.clearCart);

  const [showCouponModal, setShowCouponModal] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);

  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  
  // Calculate delivery fee
  let deliveryFee = 40;
  if (subtotal > 199 || (appliedCoupon && appliedCoupon.freeDelivery)) {
    deliveryFee = 0;
  }
  
  // Calculate discount
  let discount = 0;
  if (appliedCoupon && !appliedCoupon.freeDelivery) {
    if (appliedCoupon.discount <= 100) {
      // Percentage discount
      discount = Math.min(
        Math.floor(subtotal * (appliedCoupon.discount / 100)),
        appliedCoupon.maxDiscount
      );
    } else {
      // Flat discount
      discount = appliedCoupon.discount;
    }
  }
  
  const tax = Math.floor(subtotal * 0.05);
  const total = subtotal + deliveryFee + tax - discount;

  const applyCoupon = (code) => {
    const coupon = COUPONS.find(c => c.code.toUpperCase() === code.toUpperCase());
    
    if (!coupon) {
      Alert.alert('Invalid Coupon', 'This coupon code is not valid.');
      return;
    }
    
    if (subtotal < coupon.minOrder) {
      Alert.alert(
        'Minimum Order Not Met', 
        `Add ₹${coupon.minOrder - subtotal} more to use this coupon.`
      );
      return;
    }
    
    setAppliedCoupon(coupon);
    setShowCouponModal(false);
    setCouponCode('');
    Alert.alert('Success!', `Coupon "${coupon.code}" applied successfully!`);
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
  };

  const handleCheckout = () => {
    navigation.navigate('DeliveryAddress', {
      cart: cart,
      totalAmount: total,
    });
  };

  const renderCartItem = (item) => (
    <View key={item.id} style={styles.cartItem}>
      <View style={styles.itemImageContainer}>
        {item.imageUrl ? (
          <Image source={{ uri: item.imageUrl }} style={styles.itemImage} />
        ) : (
          <View style={styles.itemImagePlaceholder}>
            <Text style={styles.itemEmoji}>{item.emoji || '🍽️'}</Text>
          </View>
        )}
      </View>
      
      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.itemPrice}>₹{item.price}</Text>
        
        <View style={styles.quantityControl}>
          <TouchableOpacity 
            style={styles.quantityBtn}
            onPress={() => {
              if (item.quantity === 1) {
                removeFromCart(item.id);
              } else {
                updateQuantity(item.id, item.quantity - 1);
              }
            }}
          >
            <Ionicons 
              name={item.quantity === 1 ? "trash-outline" : "remove"} 
              size={16} 
              color={item.quantity === 1 ? COLORS.danger : COLORS.text} 
            />
          </TouchableOpacity>
          
          <Text style={styles.quantityText}>{item.quantity}</Text>
          
          <TouchableOpacity 
            style={styles.quantityBtn}
            onPress={() => updateQuantity(item.id, item.quantity + 1)}
          >
            <Ionicons name="add" size={16} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.itemRight}>
        <TouchableOpacity 
          style={styles.removeBtn}
          onPress={() => removeFromCart(item.id)}
        >
          <Ionicons name="close-circle" size={24} color={COLORS.textMuted} />
        </TouchableOpacity>
        <Text style={styles.itemTotal}>₹{item.price * item.quantity}</Text>
      </View>
    </View>
  );

  if (cart.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
        
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Ionicons name="arrow-back" size={24} color={COLORS.text} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Cart</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconContainer}>
            <MaterialCommunityIcons name="cart-outline" size={100} color={COLORS.textMuted} />
          </View>
          <Text style={styles.emptyTitle}>Your cart is empty</Text>
          <Text style={styles.emptySubtitle}>Add items to get started</Text>
          <TouchableOpacity 
            style={styles.browseBtn}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={styles.browseBtnText}>Browse Menu</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Cart ({cart.length})</Text>
        <TouchableOpacity 
          style={styles.clearBtn}
          onPress={() => {
            Alert.alert(
              'Clear Cart',
              'Are you sure you want to remove all items?',
              [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Clear', style: 'destructive', onPress: clearCart }
              ]
            );
          }}
        >
          <Text style={styles.clearBtnText}>Clear</Text>
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.content}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.contentContainer}
      >
        {/* Delivery Info Banner */}
        {deliveryFee === 0 ? (
          <View style={styles.infoBanner}>
            <LinearGradient
              colors={['#48C479', '#3DB86A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.infoBannerGradient}
            >
              <Ionicons name="checkmark-circle" size={20} color={COLORS.white} />
              <Text style={styles.infoBannerText}>Yay! Free delivery on this order</Text>
            </LinearGradient>
          </View>
        ) : (
          <View style={styles.infoBanner}>
            <View style={[styles.infoBannerGradient, { backgroundColor: COLORS.primaryLight }]}>
              <Ionicons name="bicycle" size={20} color={COLORS.primary} />
              <Text style={[styles.infoBannerText, { color: COLORS.primary }]}>
                Add ₹{199 - subtotal} more for free delivery
              </Text>
            </View>
          </View>
        )}

        {/* Cart Items */}
        <View style={styles.itemsSection}>
          <Text style={styles.sectionTitle}>Your Items</Text>
          {cart.map(renderCartItem)}
        </View>

        {/* Offers Section */}
        {appliedCoupon ? (
          <View style={styles.appliedCouponCard}>
            <View style={styles.appliedCouponLeft}>
              <MaterialCommunityIcons name="ticket-percent" size={24} color={COLORS.success} />
              <View style={styles.appliedCouponInfo}>
                <Text style={styles.appliedCouponCode}>{appliedCoupon.code}</Text>
                <Text style={styles.appliedCouponDesc}>{appliedCoupon.description}</Text>
              </View>
            </View>
            <TouchableOpacity onPress={removeCoupon}>
              <Ionicons name="close-circle" size={24} color={COLORS.danger} />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity 
            style={styles.offersCard}
            onPress={() => setShowCouponModal(true)}
          >
            <View style={styles.offersLeft}>
              <MaterialCommunityIcons name="ticket-percent" size={24} color={COLORS.primary} />
              <Text style={styles.offersText}>Apply Coupon</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={COLORS.textMuted} />
          </TouchableOpacity>
        )}

        {/* Bill Details */}
        <View style={styles.billCard}>
          <Text style={styles.billTitle}>Bill Details</Text>
          
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Item total</Text>
            <Text style={styles.billValue}>₹{subtotal}</Text>
          </View>
          
          <View style={styles.billRow}>
            <View style={styles.billLabelContainer}>
              <Text style={styles.billLabel}>Delivery fee</Text>
              {deliveryFee === 0 && (
                <Text style={styles.freeTag}>FREE</Text>
              )}
            </View>
            <Text style={[styles.billValue, deliveryFee === 0 && styles.strikethrough]}>
              ₹{deliveryFee === 0 ? 40 : deliveryFee}
            </Text>
          </View>
          
          <View style={styles.billRow}>
            <Text style={styles.billLabel}>Taxes & charges</Text>
            <Text style={styles.billValue}>₹{tax}</Text>
          </View>
          
          {discount > 0 && (
            <View style={styles.billRow}>
              <Text style={[styles.billLabel, { color: COLORS.success }]}>Discount</Text>
              <Text style={[styles.billValue, { color: COLORS.success }]}>-₹{discount}</Text>
            </View>
          )}
          
          <View style={styles.billDivider} />
          
          <View style={styles.billRow}>
            <Text style={styles.billTotalLabel}>To Pay</Text>
            <Text style={styles.billTotalValue}>₹{total}</Text>
          </View>
        </View>

        {/* Spacer for bottom button */}
        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Checkout Button */}
      <View style={styles.checkoutContainer}>
        <View style={styles.checkoutInfo}>
          <Text style={styles.checkoutTotal}>₹{total}</Text>
          <Text style={styles.checkoutSubtext}>TOTAL</Text>
        </View>
        <TouchableOpacity 
          style={styles.checkoutBtn}
          onPress={handleCheckout}
          activeOpacity={0.8}
        >
          <Text style={styles.checkoutBtnText}>Proceed to Pay</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.white} />
        </TouchableOpacity>
      </View>

      {/* Coupon Modal */}
      <Modal
        visible={showCouponModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCouponModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Apply Coupon</Text>
              <TouchableOpacity onPress={() => setShowCouponModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.couponInputContainer}>
              <TextInput
                style={styles.couponInput}
                placeholder="Enter coupon code"
                placeholderTextColor={COLORS.textMuted}
                value={couponCode}
                onChangeText={setCouponCode}
                autoCapitalize="characters"
              />
              <TouchableOpacity 
                style={styles.applyBtn}
                onPress={() => applyCoupon(couponCode)}
              >
                <Text style={styles.applyBtnText}>Apply</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.availableCouponsTitle}>Available Coupons</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              {COUPONS.map((coupon, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.couponCard}
                  onPress={() => applyCoupon(coupon.code)}
                >
                  <View style={styles.couponCardLeft}>
                    <View style={styles.couponIconContainer}>
                      <MaterialCommunityIcons 
                        name="ticket-percent" 
                        size={28} 
                        color={COLORS.primary} 
                      />
                    </View>
                    <View style={styles.couponCardInfo}>
                      <Text style={styles.couponCardCode}>{coupon.code}</Text>
                      <Text style={styles.couponCardDesc}>{coupon.description}</Text>
                      {coupon.minOrder > 0 && (
                        <Text style={styles.couponCardMin}>
                          Min order: ₹{coupon.minOrder}
                        </Text>
                      )}
                    </View>
                  </View>
                  <TouchableOpacity 
                    style={styles.couponApplyBtn}
                    onPress={() => applyCoupon(coupon.code)}
                  >
                    <Text style={styles.couponApplyBtnText}>APPLY</Text>
                  </TouchableOpacity>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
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
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.primary,
  },
  placeholder: {
    width: 40,
  },
  
  // EMPTY STATE
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: COLORS.textLight,
    marginBottom: 32,
  },
  browseBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
  },
  browseBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
  },
  
  // CONTENT
  content: {
    flex: 1,
  },
  contentContainer: {
    paddingBottom: 20,
  },
  
  // INFO BANNER
  infoBanner: {
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    overflow: 'hidden',
  },
  infoBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  infoBannerText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.white,
    flex: 1,
  },
  
  // ITEMS SECTION
  itemsSection: {
    marginTop: 16,
    backgroundColor: COLORS.white,
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  cartItem: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  itemImageContainer: {
    width: 70,
    height: 70,
    borderRadius: 12,
    overflow: 'hidden',
    marginRight: 12,
  },
  itemImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  itemImagePlaceholder: {
    width: '100%',
    height: '100%',
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemEmoji: {
    fontSize: 32,
  },
  itemInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  itemPrice: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 8,
  },
  quantityControl: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: COLORS.background,
    borderRadius: 8,
    paddingHorizontal: 4,
    paddingVertical: 4,
  },
  quantityBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
    marginHorizontal: 12,
  },
  itemRight: {
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  removeBtn: {
    padding: 4,
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  
  // OFFERS CARD
  offersCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  offersLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  offersText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
  },
  appliedCouponCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#E8F5E9',
    marginHorizontal: 16,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.success,
  },
  appliedCouponLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  appliedCouponInfo: {
    flex: 1,
  },
  appliedCouponCode: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.success,
    marginBottom: 2,
  },
  appliedCouponDesc: {
    fontSize: 12,
    color: COLORS.textLight,
  },
  
  // BILL DETAILS
  billCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 12,
  },
  billTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 16,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  billLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  billLabel: {
    fontSize: 14,
    color: COLORS.textLight,
  },
  billValue: {
    fontSize: 14,
    color: COLORS.text,
    fontWeight: '500',
  },
  freeTag: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.success,
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
  strikethrough: {
    textDecorationLine: 'line-through',
    color: COLORS.textMuted,
  },
  billDivider: {
    height: 1,
    backgroundColor: COLORS.border,
    marginVertical: 12,
  },
  billTotalLabel: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  billTotalValue: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
  },
  
  // CHECKOUT BUTTON
  checkoutContainer: {
    flexDirection: 'row',
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    gap: 12,
    alignItems: 'center',
  },
  checkoutInfo: {
    justifyContent: 'center',
  },
  checkoutTotal: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
  },
  checkoutSubtext: {
    fontSize: 11,
    color: COLORS.textLight,
    marginTop: 2,
  },
  checkoutBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },
  checkoutBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.white,
    letterSpacing: 0.5,
  },
  
  // COUPON MODAL
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.text,
  },
  couponInputContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 24,
    gap: 12,
  },
  couponInput: {
    flex: 1,
    height: 48,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.text,
    textTransform: 'uppercase',
  },
  applyBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  availableCouponsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.text,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  couponCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    backgroundColor: COLORS.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
  },
  couponCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  couponIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.primaryLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  couponCardInfo: {
    flex: 1,
  },
  couponCardCode: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    marginBottom: 4,
  },
  couponCardDesc: {
    fontSize: 13,
    color: COLORS.textLight,
    marginBottom: 2,
  },
  couponCardMin: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
  couponApplyBtn: {
    backgroundColor: COLORS.white,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  couponApplyBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
});
