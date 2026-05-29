import { Text, TextInput, View, TouchableOpacity, useColorScheme, ActivityIndicator, Linking } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useState, useEffect } from "react";

import api from "../utils/axios/axios";
import { saveToken, removeToken } from "../utils/auth/storage";
import { useAuth } from "../context/AuthContext";
import { useAppDispatch } from "../redux/hooks";
import { authStart, authSuccess, authFailure, logout as logoutAction } from "../redux/slices/userSlice";

export const Signup = ({ navigation }: { navigation: any }) => {
    const isDarkMode = useColorScheme() === 'dark';
    const [User, setUser] = useState({ name: "", email: "", password: "", role: "USER" })
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const dispatch = useAppDispatch();

    const handleInputChange = (key: string, value: string) => {
        setUser({ ...User, [key]: value })
    }

    const handleEmployerSignup = () => {
        Linking.openURL('https://jobportall-xi.vercel.app/auth/signup');
    };

    const handleSignup = async () => {
        setError("");
        setSuccess("");
        try {
            setIsLoading(true);
            dispatch(authStart());
            // console.log("User : ", User)
            const response = await api.post("/auth/signup", User)
            if (response.data?.token) {
                await login(response.data.token);
                dispatch(authSuccess({
                    token: response.data.token,
                    user: response.data.user,
                }));
            }
            setSuccess("User created successfully");
            setError("");
        } catch (error: any) {
            console.error("Signup Error Detail:", error?.response?.data || error.message);
            const errorMsg = error?.response?.data?.message || "Something went wrong. Please try again.";
            setError(errorMsg);
            dispatch(authFailure(errorMsg));
            setSuccess("");
        } finally {
            setIsLoading(false);
        }
    }


    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
            <View className="flex-1 px-6 justify-center">
                <Text className="text-3xl font-bold text-gray-900 dark:text-white mb-8 text-center">Create Account</Text>
                <View className="flex flex-col gap-4 mb-6">
                    <View>
                        <TextInput
                            placeholder="Name"
                            placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                            value={User.name}
                            onChangeText={(text) => handleInputChange('name', text)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                        />
                    </View>
                    <View>
                        <TextInput
                            placeholder="Email"
                            placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                            value={User.email}
                            onChangeText={(text) => handleInputChange('email', text)}
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                        />
                    </View>
                    <View>
                        <TextInput
                            placeholder="Password"
                            placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                            value={User.password}
                            onChangeText={(text) => handleInputChange('password', text)}
                            secureTextEntry
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                        />
                    </View>
                    <View>
                        <TextInput
                            placeholder="Confirm Password"
                            placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                            secureTextEntry
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                        />
                    </View>
                </View>
                <TouchableOpacity
                    className="w-full bg-blue-600 dark:bg-blue-500 py-4 rounded-xl items-center shadow-sm"
                    onPress={handleSignup}
                    disabled={isLoading}
                >
                    <Text className="text-white font-semibold text-lg">Sign Up</Text>
                </TouchableOpacity>
                {error && <Text className="text-red-500 dark:text-red-400 font-medium mt-4">{error}</Text>}

                <TouchableOpacity className="mt-8 items-center" onPress={() => { navigation.navigate("Login") }}>
                    <Text className="text-gray-600 dark:text-gray-400 font-medium text-center">
                        Already have an account? <Text className="text-blue-600 dark:text-blue-400 font-bold">Login</Text>
                    </Text>
                </TouchableOpacity>

                <TouchableOpacity className="mt-4 items-center" onPress={handleEmployerSignup}>
                    <Text className="text-gray-600 dark:text-gray-400 font-medium">
                        Are you an employer? <Text className="text-blue-600 dark:text-blue-400 font-bold">Register on Web</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )
}

export const Login = ({ navigation }: { navigation: any }) => {
    const isDarkMode = useColorScheme() === 'dark';
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const dispatch = useAppDispatch();

    const handleSignin = async () => {
        setError("");
        setSuccess("");
        try {
            setIsLoading(true);
            dispatch(authStart());
            // console.log("Signin Payload:", { email, password });
            const response = await api.post("/auth/signin", { email, password });
            if (response.data?.token) {
                await login(response.data.token);
                dispatch(authSuccess({
                    token: response.data.token,
                    user: response.data.user,
                }));
            }
            setSuccess("Logged in successfully");
            setError("");
        } catch (error: any) {
            console.error("Login Error Detail:", error?.response?.data || error.message);
            const errorMsg = error?.response?.data?.message || "Invalid credentials. Please try again.";
            setError(errorMsg);
            dispatch(authFailure(errorMsg));
            setSuccess("");
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
            <View className="flex-1 px-6 justify-center">
                <Text className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">Welcome Back</Text>
                <Text className="text-gray-500 dark:text-gray-400 mb-8">Sign in to continue</Text>

                <View className="flex flex-col gap-4 mb-6">
                    <View>
                        <TextInput
                            placeholder="Email"
                            placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                        />
                    </View>
                    <View>
                        <TextInput
                            placeholder="Password"
                            placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry
                            className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white"
                        />
                    </View>
                </View>

                <TouchableOpacity
                    className="w-full bg-blue-600 dark:bg-blue-500 py-4 rounded-xl items-center shadow-sm"
                    onPress={handleSignin}
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text className="text-white font-semibold text-lg">Login</Text>
                    )}
                </TouchableOpacity>

                {error ? <Text className="text-red-500 dark:text-red-400 font-medium mt-4 text-center">{error}</Text> : null}
                {success ? <Text className="text-green-500 dark:text-green-400 font-medium mt-4 text-center">{success}</Text> : null}

                <TouchableOpacity className="mt-8 items-center" onPress={() => { navigation.navigate("Signup") }}>
                    <Text className="text-gray-600 dark:text-gray-400 font-medium">
                        Don't have an account? <Text className="text-blue-600 dark:text-blue-400 font-bold">Sign Up</Text>
                    </Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    )
}

export const Home = ({ navigation }: { navigation: any }) => {
    const { logout } = useAuth();
    const dispatch = useAppDispatch();
    const handleLogout = async () => {
        await logout();
        dispatch(logoutAction());
    }

    return (
        <View className="flex-1 bg-white dark:bg-gray-900">
            <View className="flex-1 items-center justify-center">
                <Text className="text-2xl font-bold text-gray-900 dark:text-white">Home Dashboard</Text>
                <Text className="text-gray-500 dark:text-gray-400 mt-2">Welcome to your Job Portal</Text>

                <TouchableOpacity
                    className="mt-10 bg-red-500 px-8 py-3 rounded-xl"
                    onPress={handleLogout}
                >
                    <Text className="text-white font-bold text-lg">Logout</Text>
                </TouchableOpacity>
            </View>
        </View>
    )
}
