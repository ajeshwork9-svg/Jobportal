import { useColorScheme, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';
import { Home } from '../home/home';
import { SavedScreen } from '../screens/SavedScreen';
import { NotificationScreen } from '../screens/NotificationScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { useAppSelector } from '../../redux/hooks';

const Tab = createBottomTabNavigator();

const TAB_ICON: Record<string, { focused: string; unfocused: string }> = {
    Home: { focused: 'home', unfocused: 'home-outline' },
    Saved: { focused: 'bookmark', unfocused: 'bookmark-outline' },
    Notifications: { focused: 'notifications', unfocused: 'notifications-outline' },
    Profile: { focused: 'person', unfocused: 'person-outline' },
};

export const BottomTabNavigator = () => {
    const isDarkMode = useColorScheme() === 'dark';
    const unreadCount = useAppSelector(s => s.notification.unreadCount);

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                tabBarIcon: ({ focused, color, size }) => {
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
                    elevation: 0, // Android shadow off — border is enough
                    shadowOpacity: 0, // iOS shadow off
                },
                tabBarLabelStyle: {
                    fontSize: 11,
                    fontWeight: '600',
                },
                headerStyle: {
                    backgroundColor: isDarkMode ? '#111827' : '#ffffff',
                    elevation: 0,
                    shadowOpacity: 0,
                    borderBottomWidth: 0,
                },
                headerTintColor: isDarkMode ? '#ffffff' : '#000000',
                headerTitleStyle: {
                    fontWeight: '700',
                    fontSize: 18,
                },
            })}
        >
            <Tab.Screen
                name="Home"
                component={Home}
                options={{ headerShown: false }}
            />
            <Tab.Screen
                name="Saved"
                component={SavedScreen}
                options={{ headerShown: false }}
            />
            <Tab.Screen
                name="Notifications"
                component={NotificationScreen}
                options={{
                    headerShown: false,
                    tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
                    tabBarBadgeStyle: { fontSize: 10, minWidth: 16, height: 16, lineHeight: 16, backgroundColor: '#ef4444' },
                }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{ headerShown: false }}
            />
        </Tab.Navigator>
    );
};
