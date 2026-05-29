/**
 * Job Portal App
 */

import { StatusBar, useColorScheme, ActivityIndicator, View } from 'react-native';
import { Login, Signup } from './components/signup';
import { BottomTabNavigator } from './components/navigation/BottomTabNavigator';
import { EmployerTabNavigator } from './components/navigation/EmployerTabNavigator';
import { EmployerJobDetailScreen } from './components/screens/EmployerJobDetailScreen';
import { EmployerApplicationDetailScreen } from './components/screens/EmployerApplicationDetailScreen';
import EmployerJobEditorScreen from './components/screens/EmployerJobEditorScreen';
import { JobScreen } from './components/screens/JobScreen';
import { ApplyScreen } from './components/screens/ApplyScreen';
import { AppliedScreen } from './components/screens/AppliedScreen';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import "./global.css";
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Provider } from 'react-redux';
import { store } from './redux/store';
import { useAppSelector, useAppDispatch } from './redux/hooks';
import { checkAuth } from './redux/slices/userSlice';
import EmployerJobCreate from './components/screens/EmployerJobCreate';
import { EditProfessionalScreen } from './components/screens/EditProfessionalScreen';
import EditPersonalDetals from './components/screens/EditPersonalDetals';
import AddCompany from './components/screens/AddCompany';
import React from 'react';
import { useNotificationPolling } from './hooks/getNoyification';
import BootSplash from 'react-native-bootsplash';

const Stack = createNativeStackNavigator();
// When user login rehydrate the state using the asyncThunk => when user login => rehydate state using the api
function Navigation() {
  const isDarkMode = useColorScheme() === 'dark';
  const { isAuthenticated } = useAuth();
  const { user, error } = useAppSelector((state) => state.user);
  console.log("User : ", user);
  console.log("Authenticated : ", isAuthenticated);

  const dispatch = useAppDispatch();
  useNotificationPolling();

  // Rehydrate state when authenticated
  React.useEffect(() => {
    if (isAuthenticated && !user) {
      dispatch(checkAuth());
    }
  }, [isAuthenticated, user, dispatch]);

  const isLoading = isAuthenticated === null || (isAuthenticated && !user && !error);

  React.useEffect(() => {
    if (!isLoading) {
      BootSplash.hide({ fade: true }).catch((err) => {
        console.warn("BootSplash.hide error:", err);
      });
    }
  }, [isLoading]);

  // Show loading indicator while waiting for auth context OR while fetching user data
  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <NavigationContainer theme={isDarkMode ? DarkTheme : DefaultTheme}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} backgroundColor={isDarkMode ? '#111827' : '#ffffff'} />
      <Stack.Navigator screenOptions={{
        headerStyle: {
          backgroundColor: isDarkMode ? '#111827' : '#ffffff',
        },
        headerTintColor: isDarkMode ? '#ffffff' : '#000000',
      }}>
        {isAuthenticated ? (
          user?.role === 'EMPLOYER'
            ? (
              <>
                <Stack.Screen name="EmployerMain" component={EmployerTabNavigator} options={{ headerShown: false }} />
                <Stack.Screen name="EmployerJobDetail" component={EmployerJobDetailScreen} options={{ headerShown: false }} />
                <Stack.Screen name="EmployerApplicationDetail" component={EmployerApplicationDetailScreen} options={{ headerShown: false }} />
                <Stack.Screen name="EmployPostJob" component={EmployerJobCreate} options={{ headerShown: false }} />
                <Stack.Screen name="EmployerJobEditor" component={EmployerJobEditorScreen} options={{ headerShown: false }} />
                <Stack.Screen name="AddCompany" component={AddCompany} options={{ headerShown: false }} />
              </>
            ) : (
              <>
                <Stack.Screen name="Main" component={BottomTabNavigator} options={{ headerShown: false }} />
                <Stack.Screen name="Job" component={JobScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Apply" component={ApplyScreen} options={{ headerShown: false }} />
                <Stack.Screen name="Applied" component={AppliedScreen} options={{ headerShown: false }} />
                <Stack.Screen name="EditProfessional" component={EditProfessionalScreen} options={{ headerShown: false }} />
                <Stack.Screen name='EditPersonal' component={EditPersonalDetals} options={{ headerShown: false }} />
                <Stack.Screen name='AddCompany' component={AddCompany} options={{ headerShown: false }} />
              </>
            )
        ) : (
          <>
            <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
            <Stack.Screen name="Signup" component={Signup} options={{ headerShown: false }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

function App() {
  // make a function and call it using useEffect for rehydrating user state.
  return (
    <Provider store={store}>
      <SafeAreaProvider>
        <AuthProvider>
          <Navigation />
        </AuthProvider>
      </SafeAreaProvider>
    </Provider>
  );
};

export default App;
