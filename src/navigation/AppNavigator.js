import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

import SplashScreen from '../screens/SplashScreen';
import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import NewHomeScreen from '../screens/NewHomeScreen';
import FoodDetailScreen from '../screens/FoodDetailScreen';
import DeliveryAddressScreen from '../screens/DeliveryAddressScreen';
import PaymentOptionsScreen from '../screens/PaymentOptionsScreen';
import OrderWaitingScreen from '../screens/OrderWaitingScreen';
import CartScreen from '../screens/CartScreen';
import OrderTrackingScreen from '../screens/OrderTrackingScreen';
import OrderSuccessScreen from '../screens/OrderSuccessScreen';
import ProfileScreen from '../screens/ProfileScreen';
import MyOrdersScreen from '../screens/MyOrdersScreen';
import EditProfileScreen from '../screens/EditProfileScreen';

import { PREMIUM_COLORS, PREMIUM_SPACING, PREMIUM_SHADOWS } from '../constants/premiumTheme';
import { useStore } from '../store/useStore';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  const cart = useStore(state => state.cart);
  const cartCount = cart.length;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          height: PREMIUM_SPACING.bottomNavHeight,
          paddingBottom: 20,
          paddingTop: 12,
          borderTopLeftRadius: 28,
          borderTopRightRadius: 28,
          position: 'absolute',
          backgroundColor: PREMIUM_COLORS.cardBG,
          ...PREMIUM_SHADOWS.footer,
        },
        tabBarActiveTintColor: PREMIUM_COLORS.footerActive,
        tabBarInactiveTintColor: PREMIUM_COLORS.footerInactive,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
          marginTop: 4,
        },
        tabBarIcon: ({ focused }) => {
          let icon = '';
          let size = focused ? PREMIUM_SPACING.footerIconActive : PREMIUM_SPACING.footerIconInactive;
          
          if (route.name === 'Home') {
            icon = '🏠';
          } else if (route.name === 'Orders') {
            icon = '📋';
          } else if (route.name === 'Cart') {
            icon = '🛒';
          } else if (route.name === 'Profile') {
            icon = '👤';
          }
          
          return <Text style={{ fontSize: size }}>{icon}</Text>;
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={NewHomeScreen}
        options={{
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen 
        name="Orders" 
        component={MyOrdersScreen}
        options={{
          tabBarLabel: 'Orders',
        }}
      />
      <Tab.Screen 
        name="Cart" 
        component={CartScreen}
        options={{
          tabBarLabel: 'Cart',
          tabBarBadge: cartCount > 0 ? cartCount : null,
          tabBarBadgeStyle: {
            backgroundColor: PREMIUM_COLORS.primary,
            color: PREMIUM_COLORS.white,
            fontSize: 10,
            fontWeight: '700',
            minWidth: 18,
            height: 18,
            borderRadius: 9,
            marginTop: 2,
          },
        }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Splash" component={SplashScreen} />
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="Main" component={MainTabs} />
        <Stack.Screen name="FoodDetail" component={FoodDetailScreen} />
        <Stack.Screen name="DeliveryAddress" component={DeliveryAddressScreen} />
        <Stack.Screen name="PaymentOptions" component={PaymentOptionsScreen} />
        <Stack.Screen name="OrderWaiting" component={OrderWaitingScreen} />
        <Stack.Screen name="OrderTracking" component={OrderTrackingScreen} />
        <Stack.Screen name="OrderSuccess" component={OrderSuccessScreen} />
        <Stack.Screen name="EditProfile" component={EditProfileScreen} />
        <Stack.Screen name="MyOrders" component={MyOrdersScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
