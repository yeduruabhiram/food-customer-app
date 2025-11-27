import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db, auth } from '../config/firebase';
import { COLORS, SIZES, SHADOWS } from '../constants/theme';

export default function MyOrdersScreen({ navigation }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const userId = auth.currentUser?.uid;
    if (!userId) {
      setLoading(false);
      return;
    }

    const ordersQuery = query(
      collection(db, 'orders'),
      where('userId', '==', userId)
    );

    const unsubscribe = onSnapshot(ordersQuery, (snapshot) => {
      const ordersData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
      })).sort((a, b) => b.createdAt - a.createdAt);
      
      setOrders(ordersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#FFA500';
      case 'preparing': return '#FF6B6B';
      case 'ready': return '#4ECDC4';
      case 'picked_up': return '#95E1D3';
      case 'completed': return '#4CAF50';
      case 'cancelled': return '#F44336';
      default: return COLORS.grey;
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return '📝 Pending';
      case 'preparing': return '👨‍🍳 Preparing';
      case 'ready': return '📦 Ready';
      case 'picked_up': return '🚴 Out for Delivery';
      case 'completed': return '✅ Delivered';
      case 'cancelled': return '❌ Cancelled';
      default: return status;
    }
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter);

  if (loading) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.loadingEmoji}>⏳</Text>
        <Text style={styles.loadingText}>Loading your orders...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton} 
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backIcon}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Orders</Text>
        <View style={{ width: 50 }} />
      </View>

      {/* Filter Tabs */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.filterSection}
        contentContainerStyle={styles.filterContent}
      >
        <TouchableOpacity
          style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            All ({orders.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'pending' && styles.filterTabActive]}
          onPress={() => setFilter('pending')}
        >
          <Text style={[styles.filterText, filter === 'pending' && styles.filterTextActive]}>
            Pending
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'picked_up' && styles.filterTabActive]}
          onPress={() => setFilter('picked_up')}
        >
          <Text style={[styles.filterText, filter === 'picked_up' && styles.filterTextActive]}>
            Active
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filterTab, filter === 'completed' && styles.filterTabActive]}
          onPress={() => setFilter('completed')}
        >
          <Text style={[styles.filterText, filter === 'completed' && styles.filterTextActive]}>
            Completed
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {filteredOrders.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📦</Text>
            <Text style={styles.emptyText}>No orders yet</Text>
            <Text style={styles.emptySubtext}>Start ordering delicious food!</Text>
            <TouchableOpacity 
              style={styles.browseButton}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.browseButtonText}>Browse Food</Text>
            </TouchableOpacity>
          </View>
        ) : (
          filteredOrders.map((order, index) => {
            const statusColor = getStatusColor(order.status);
            const isEven = index % 2 === 0;
            
            return (
              <TouchableOpacity
                key={order.id}
                style={[
                  styles.orderCard,
                  { borderLeftColor: statusColor, borderLeftWidth: 6 }
                ]}
                onPress={() => navigation.navigate('OrderTracking', { orderId: order.id, orderData: order })}
                activeOpacity={0.7}
              >
                {/* Status Badge - Top Right */}
                <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
                  <Text style={styles.statusText}>
                    {getStatusText(order.status)}
                  </Text>
                </View>

                {/* Order ID with Icon */}
                <View style={styles.orderIdRow}>
                  <View style={[styles.orderIconCircle, { backgroundColor: statusColor + '20' }]}>
                    <Text style={styles.orderIcon}>🍽️</Text>
                  </View>
                  <View style={styles.orderIdInfo}>
                    <Text style={styles.orderIdLabel}>Order ID</Text>
                    <Text style={styles.orderId}>#{order.id.slice(-8).toUpperCase()}</Text>
                  </View>
                </View>

                {/* Restaurant Name with Icon */}
                <View style={styles.restaurantRow}>
                  <Text style={styles.restaurantIcon}>🏪</Text>
                  <Text style={styles.restaurantName} numberOfLines={1}>
                    {order.supplierName || 'Restaurant'}
                  </Text>
                </View>

                {/* Items and Price */}
                <View style={styles.detailsRow}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailIcon}>📦</Text>
                    <Text style={styles.detailText}>
                      {order.items?.length || 0} items
                    </Text>
                  </View>
                  <View style={styles.priceBadge}>
                    <Text style={styles.priceText}>₹{order.total}</Text>
                  </View>
                </View>

                {/* Date and Time */}
                <View style={styles.dateRow}>
                  <Text style={styles.dateIcon}>📅</Text>
                  <Text style={styles.dateText}>
                    {order.createdAt.toLocaleDateString('en-IN', { 
                      day: 'numeric', 
                      month: 'short',
                      year: 'numeric'
                    })}
                  </Text>
                  <Text style={styles.dateSeparator}>•</Text>
                  <Text style={styles.timeText}>
                    {order.createdAt.toLocaleTimeString('en-IN', { 
                      hour: '2-digit', 
                      minute: '2-digit'
                    })}
                  </Text>
                </View>

                {/* Action Button */}
                <View style={styles.actionRow}>
                  <View style={[styles.actionButton, { backgroundColor: statusColor + '15' }]}>
                    <Text style={[styles.actionText, { color: statusColor }]}>
                      View Details
                    </Text>
                    <Text style={[styles.actionArrow, { color: statusColor }]}>→</Text>
                  </View>
                </View>
              </TouchableOpacity>
            );
          })
        )}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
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
    color: COLORS.grey,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 60,
    paddingHorizontal: SIZES.padding,
    paddingBottom: 20,
    backgroundColor: COLORS.white,
  },
  backButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.lightGrey,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 32,
    color: COLORS.black,
  },
  headerTitle: {
    fontSize: 42,
    fontWeight: 'bold',
    color: COLORS.black,
  },
  filterSection: {
    marginBottom: 12,
  },
  filterContent: {
    paddingHorizontal: SIZES.padding,
    gap: 10,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    backgroundColor: COLORS.lightGrey,
  },
  filterTabActive: {
    backgroundColor: COLORS.primary,
  },
  filterText: {
    fontSize: 22,
    fontWeight: '600',
    color: COLORS.grey,
  },
  filterTextActive: {
    color: COLORS.white,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 100,
  },
  orderCard: {
    backgroundColor: COLORS.white,
    marginHorizontal: SIZES.padding,
    marginBottom: 20,
    padding: 24,
    borderRadius: 24,
    position: 'relative',
    ...SHADOWS.medium,
  },
  statusBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    ...SHADOWS.small,
  },
  statusText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.white,
  },
  orderIdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    marginTop: 8,
  },
  orderIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  orderIcon: {
    fontSize: 32,
  },
  orderIdInfo: {
    flex: 1,
  },
  orderIdLabel: {
    fontSize: 20,
    color: COLORS.grey,
    marginBottom: 4,
  },
  orderId: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.black,
    fontFamily: 'monospace',
  },
  restaurantRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
    backgroundColor: COLORS.lightGrey,
    padding: 12,
    borderRadius: 16,
  },
  restaurantIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  restaurantName: {
    flex: 1,
    fontSize: 28,
    fontWeight: '600',
    color: COLORS.black,
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  detailIcon: {
    fontSize: 24,
    marginRight: 8,
  },
  detailText: {
    fontSize: 26,
    color: COLORS.grey,
    fontWeight: '500',
  },
  priceBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
  },
  priceText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#2E7D32',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dateIcon: {
    fontSize: 20,
    marginRight: 8,
  },
  dateText: {
    fontSize: 22,
    color: COLORS.grey,
  },
  dateSeparator: {
    fontSize: 22,
    color: COLORS.grey,
    marginHorizontal: 8,
  },
  timeText: {
    fontSize: 22,
    color: COLORS.grey,
  },
  actionRow: {
    marginTop: 8,
  },
  actionButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 16,
    gap: 8,
  },
  actionText: {
    fontSize: 26,
    fontWeight: '700',
  },
  actionArrow: {
    fontSize: 26,
    fontWeight: 'bold',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 100,
    paddingHorizontal: SIZES.padding,
  },
  emptyEmoji: {
    fontSize: 100,
    marginBottom: 20,
  },
  emptyText: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.black,
    marginBottom: 12,
  },
  emptySubtext: {
    fontSize: 28,
    color: COLORS.grey,
    marginBottom: 30,
  },
  browseButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 40,
    paddingVertical: 16,
    borderRadius: 20,
    ...SHADOWS.medium,
  },
  browseButtonText: {
    fontSize: 30,
    fontWeight: 'bold',
    color: COLORS.white,
  },
});
