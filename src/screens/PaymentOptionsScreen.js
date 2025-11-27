import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';
import { useStore } from '../store/useStore';

export default function PaymentOptionsScreen({ route, navigation }) {
  const { item, quantity, totalAmount, deliveryAddress, customerName, customerPhone, cart, customerLocation } = route.params;
  const [selectedPayment, setSelectedPayment] = useState('cod');
  const [loading, setLoading] = useState(false);
  const clearCart = useStore(state => state.clearCart);

  const paymentMethods = [
    {
      id: 'cod',
      name: 'Cash on Delivery',
      icon: '💵',
      description: 'Pay when you receive',
    },
    {
      id: 'phonepe',
      name: 'PhonePe',
      icon: '📱',
      description: 'Pay via PhonePe UPI',
      disabled: true,
    },
    {
      id: 'gpay',
      name: 'Google Pay',
      icon: '🔵',
      description: 'Pay via Google Pay',
      disabled: true,
    },
    {
      id: 'paytm',
      name: 'Paytm',
      icon: '💙',
      description: 'Pay via Paytm Wallet/UPI',
      disabled: true,
    },
  ];

  const handlePlaceOrder = async () => {
    if (!selectedPayment) {
      alert('Please select a payment method');
      return;
    }

    setLoading(true);

    try {
      const userId = auth.currentUser?.uid;
      
      // Prepare items array
      let orderItems;
      let supplierId;
      let supplierName;
      
      if (cart && cart.length > 0) {
        // Order from cart
        orderItems = cart.map(cartItem => ({
          id: cartItem.id,
          name: cartItem.name,
          price: cartItem.price,
          quantity: cartItem.quantity,
          imageUrl: cartItem.imageUrl,
          emoji: cartItem.emoji,
        }));
        // Use first item's supplier (in real app, handle multiple suppliers)
        supplierId = cart[0].supplierId;
        supplierName = cart[0].supplierName;
      } else {
        // Single item order
        orderItems = [{
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: quantity,
          imageUrl: item.imageUrl,
          emoji: item.emoji,
        }];
        supplierId = item.supplierId;
        supplierName = item.supplierName;
      }
      
      const orderData = {
        userId: userId,
        items: orderItems,
        supplierId: supplierId,
        supplierName: supplierName,
        subtotal: cart ? totalAmount - 40 : totalAmount,
        deliveryFee: 40,
        total: totalAmount,
        deliveryAddress: deliveryAddress,
        customerName: customerName,
        customerPhone: customerPhone,
        customerLocation: customerLocation || null,
        paymentMethod: selectedPayment,
        paymentStatus: selectedPayment === 'cod' ? 'pending' : 'paid',
        status: 'pending',
        deliveryAgentId: null,
        deliveryAgentLocation: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const orderRef = await addDoc(collection(db, 'orders'), orderData);

      // Clear cart
      clearCart();

      setLoading(false);

      // Navigate to order success screen
      navigation.navigate('OrderSuccess', { 
        orderId: orderRef.id,
        orderData: orderData,
      });
    } catch (error) {
      console.error('Error placing order:', error);
      alert('Error placing order: ' + error.message);
      setLoading(false);
    }
  };

  const deliveryFee = 40;
  const finalTotal = totalAmount + deliveryFee;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Payment Options</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Payment Methods */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Select Payment Method</Text>
          
          {paymentMethods.map((method) => (
            <TouchableOpacity
              key={method.id}
              style={[
                styles.paymentCard,
                selectedPayment === method.id && styles.selectedPayment,
                method.disabled && styles.disabledPayment,
              ]}
              onPress={() => !method.disabled && setSelectedPayment(method.id)}
              disabled={method.disabled}
            >
              <View style={styles.paymentLeft}>
                <Text style={styles.paymentIcon}>{method.icon}</Text>
                <View style={styles.paymentInfo}>
                  <Text style={styles.paymentName}>{method.name}</Text>
                  <Text style={styles.paymentDescription}>{method.description}</Text>
                  {method.disabled && (
                    <Text style={styles.comingSoon}>Coming Soon</Text>
                  )}
                </View>
              </View>
              {selectedPayment === method.id && (
                <Text style={styles.checkmark}>✓</Text>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Order Summary</Text>
          <View style={styles.summaryCard}>
            {cart && cart.length > 0 ? (
              cart.map((cartItem, index) => (
                <View key={cartItem.id + index}>
                  <View style={styles.itemRow}>
                    <Text style={styles.itemEmoji}>{cartItem.emoji || '🍕'}</Text>
                    <View style={styles.itemDetails}>
                      <Text style={styles.itemName}>{cartItem.name}</Text>
                      <Text style={styles.itemQuantity}>Quantity: {cartItem.quantity}</Text>
                    </View>
                    <Text style={styles.itemPrice}>₹{cartItem.price * cartItem.quantity}</Text>
                  </View>
                  {index < cart.length - 1 && <View style={styles.divider} />}
                </View>
              ))
            ) : (
              <View style={styles.itemRow}>
                <Text style={styles.itemEmoji}>{item.emoji || '🍕'}</Text>
                <View style={styles.itemDetails}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemQuantity}>Quantity: {quantity}</Text>
                </View>
                <Text style={styles.itemPrice}>₹{item.price * quantity}</Text>
              </View>
            )}

            <View style={styles.divider} />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>₹{cart ? totalAmount - 40 : totalAmount}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>₹{deliveryFee}</Text>
            </View>
            <View style={[styles.summaryRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount</Text>
              <Text style={styles.totalValue}>₹{finalTotal}</Text>
            </View>
          </View>
        </View>

        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Delivery Address</Text>
          <View style={styles.addressCard}>
            <Text style={styles.addressName}>{customerName}</Text>
            <Text style={styles.addressText}>{deliveryAddress}</Text>
            <Text style={styles.addressText}>📞 {customerPhone}</Text>
          </View>
        </View>

        {/* Bottom Button */}
        <View style={styles.bottomBar}>
        <View style={styles.totalContainer}>
          <Text style={styles.totalBottomLabel}>Total</Text>
          <Text style={styles.totalBottomValue}>₹{finalTotal}</Text>
        </View>
        <TouchableOpacity 
          style={[styles.placeOrderButton, loading && styles.disabledButton]} 
          onPress={handlePlaceOrder}
          disabled={loading}
        >
          <Text style={styles.placeOrderText}>
            {loading ? 'Placing Order...' : 'Place Order'}
          </Text>
        </TouchableOpacity>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SIZES.padding,
    paddingTop: 60,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.lightGrey,
  },
  backButton: {
    fontSize: 36,
    color: COLORS.black,
  },
  headerTitle: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  section: {
    padding: SIZES.padding,
  },
  sectionTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 20,
  },
  paymentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: COLORS.lightGrey,
  },
  selectedPayment: {
    borderColor: COLORS.primary,
    backgroundColor: '#FFF5E6',
  },
  disabledPayment: {
    opacity: 0.5,
  },
  paymentLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  paymentIcon: {
    fontSize: 50,
    marginRight: 20,
  },
  paymentInfo: {
    flex: 1,
  },
  paymentName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 4,
  },
  paymentDescription: {
    fontSize: 26,
    color: COLORS.grey,
  },
  comingSoon: {
    fontSize: 24,
    color: COLORS.primary,
    marginTop: 4,
    fontStyle: 'italic',
  },
  checkmark: {
    fontSize: 40,
    color: COLORS.primary,
    fontWeight: 'bold',
  },
  summaryCard: {
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  itemEmoji: {
    fontSize: 60,
    marginRight: 16,
  },
  itemDetails: {
    flex: 1,
  },
  itemName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 4,
  },
  itemQuantity: {
    fontSize: 26,
    color: COLORS.grey,
  },
  itemPrice: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.lightGrey,
    marginVertical: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 30,
    color: COLORS.grey,
  },
  summaryValue: {
    fontSize: 30,
    color: COLORS.black,
    fontWeight: '600',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    paddingTop: 16,
    marginTop: 8,
  },
  totalLabel: {
    fontSize: 34,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  totalValue: {
    fontSize: 34,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  addressCard: {
    backgroundColor: COLORS.white,
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: COLORS.lightGrey,
  },
  addressName: {
    fontSize: 32,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 8,
  },
  addressText: {
    fontSize: 28,
    color: COLORS.grey,
    marginBottom: 4,
  },
  bottomBar: {
    padding: SIZES.padding,
    paddingBottom: 20,
    borderTopWidth: 1,
    borderTopColor: COLORS.lightGrey,
    backgroundColor: COLORS.white,
    marginBottom: 84,
    ...SHADOWS.medium,
  },
  totalContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  totalBottomLabel: {
    fontSize: 32,
    fontWeight: '600',
    color: COLORS.grey,
  },
  totalBottomValue: {
    fontSize: 38,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  placeOrderButton: {
    backgroundColor: COLORS.primary,
    height: SIZES.buttonHeight,
    borderRadius: SIZES.buttonRadius,
    justifyContent: 'center',
    alignItems: 'center',
    ...SHADOWS.medium,
  },
  disabledButton: {
    opacity: 0.6,
  },
  placeOrderText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});
