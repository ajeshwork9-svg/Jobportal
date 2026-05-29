import { useColorScheme, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView, View, Text } from 'react-native';
import { EmployerDashboardScreen } from '../screens/EmployerDashboardScreen';
import { EmployerAppliedScreen } from '../screens/EmployerAppliedScreen';
import { EmployerProfileScreen } from '../screens/EmployerProfileScreen';
import EmployerJobCreate from '../screens/EmployerJobCreate';
import CompanyTab from '../screens/Company';
import { NotificationScreen } from '../screens/NotificationScreen';


// Placeholder screens – replace with real implementations later

// const NotificationScreen = () => (
//   <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
//     <View className="flex-1 items-center justify-center">
//       <Text className="text-xl font-bold text-gray-900 dark:text-white">Employer Notifications (Coming Soon)</Text>
//     </View>
//   </SafeAreaView>
// );



const Tab = createBottomTabNavigator();

const TAB_ICON: Record<string, { focused: string; unfocused: string }> = {
  Dashboard: { focused: 'home', unfocused: 'home-outline' },
  Applied: { focused: 'briefcase', unfocused: 'briefcase-outline' },
  PostNewJob: { focused: 'bag-add', unfocused: 'bag-add-outline' },
  Notification: { focused: 'notifications', unfocused: 'notifications-outline' },
  Profile: { focused: 'person', unfocused: 'person-outline' },
};

export const EmployerTabNavigator = () => {
  const isDarkMode = useColorScheme() === 'dark';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color }) => {
          const iconSet = TAB_ICON[route.name];
          const iconName = focused ? iconSet.focused : iconSet.unfocused;
          return <Icon name={iconName} size={24} color={color} />;
        },
        tabBarActiveTintColor: '#3b82f6',
        tabBarInactiveTintColor: isDarkMode ? '#6b7280' : '#9ca3af',
        tabBarStyle: {
          backgroundColor: isDarkMode ? '#111827' : '#ffffff',
          borderTopColor: isDarkMode ? '#1f2937' : '#f3f4f6',
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingBottom: Platform.OS === 'ios' ? 28 : 8,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
        headerShown: false,
      })}
    >
      <Tab.Screen name="Dashboard" component={EmployerDashboardScreen} />
      <Tab.Screen name="Applied" component={EmployerAppliedScreen} />
      <Tab.Screen name="PostNewJob" component={CompanyTab} />
      <Tab.Screen name="Notification" component={NotificationScreen} />
      <Tab.Screen name="Profile" component={EmployerProfileScreen} />
    </Tab.Navigator>
  );
};

