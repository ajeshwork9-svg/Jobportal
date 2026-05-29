import { View, Text, TouchableOpacity, useColorScheme, ScrollView } from 'react-native';
import React, { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';

const DetailRow = ({ label, value }: { label: string, value?: string | number | null }) => {
    if (!value) return null;
    return (
        <View className="flex-row py-3 border-b border-gray-100 dark:border-gray-700">
            <Text className="w-1/3 text-sm text-gray-500 dark:text-gray-400 font-medium">{label}</Text>
            <Text className="flex-1 text-sm text-gray-900 dark:text-white font-medium">{value}</Text>
        </View>
    );
};
import { useAuth } from '../../context/AuthContext';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { logout as logoutAction, checkAuth } from '../../redux/slices/userSlice';
import Icon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';

export const ProfileScreen = ({ navigation }: { navigation: any }) => {
    const isDarkMode = useColorScheme() === 'dark';
    const { logout } = useAuth();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    console.log("User1", user)

    // Refresh user data (including professional details) when screen comes into focus
    useFocusEffect(
        useCallback(() => {
            dispatch(checkAuth());
        }, [dispatch])
    );

    const handleLogout = async () => {
        await logout();
        dispatch(logoutAction());
    };

    const displayName = user?.name || 'Guest User';
    const displayEmail = user?.email || 'No email provided';
    const displayRole = user?.role;

    const personal = (user as any)?.personalDetail || user?.personal;
    const profesional = user?.profesional;

    return (
        <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <View className="px-6 pt-6 pb-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm z-10">
                <Text className="text-3xl font-bold text-gray-900 dark:text-white">Profile</Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Profile Info */}
                <View className="items-center mt-8 px-6">
                    <View className="w-24 h-24 bg-blue-100 dark:bg-blue-900 rounded-full items-center justify-center mb-4 border-4 border-white dark:border-gray-800 shadow-sm">
                        <Icon name="person" size={48} color={isDarkMode ? '#93c5fd' : '#3b82f6'} />
                    </View>

                    <Text className="text-2xl font-bold text-gray-900 dark:text-white">
                        {displayName}
                    </Text>
                    <Text className="text-base text-gray-500 dark:text-gray-400 mt-1">
                        {displayEmail}
                    </Text>

                    {displayRole && (
                        <View className="mt-3 px-4 py-1.5 bg-blue-100 dark:bg-blue-900/50 rounded-full">
                            <Text className="text-blue-700 dark:text-blue-300 font-bold text-xs uppercase tracking-wider">
                                {displayRole}
                            </Text>
                        </View>
                    )}
                </View>

                {/* Personal Details */}
                {user?.role === 'USER' && (
                    <View className="mt-8 px-6">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-xl font-bold text-gray-900 dark:text-white">Personal Details</Text>
                            <TouchableOpacity className="flex-row items-center bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-full"
                                onPress={() => navigation.navigate('EditPersonal')}
                            >
                                <Icon name="pencil" size={14} color={isDarkMode ? '#e5e7eb' : '#374151'} />
                                <Text className="ml-1 text-sm font-medium text-gray-700 dark:text-gray-300">Edit</Text>
                            </TouchableOpacity>
                        </View>
                        <View className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm overflow-hidden">
                            {personal ? (
                                <>
                                    <DetailRow label="Phone" value={personal.phone} />
                                    <DetailRow label="Location" value={[personal.city, personal.state, personal.country].filter(Boolean).join(', ')} />
                                    <DetailRow label="DOB" value={personal.dob} />
                                    <DetailRow label="Gender" value={personal.gender} />
                                    <DetailRow label="Bio" value={personal.bio} />
                                </>
                            ) : (
                                <Text className="text-sm text-gray-500 dark:text-gray-400 italic text-center py-4">No personal details added yet.</Text>
                            )}
                        </View>
                    </View>
                )}

                {/* Professional Details */}
                {displayRole === 'USER' && (
                    <View className="mt-8 px-6">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-xl font-bold text-gray-900 dark:text-white">Professional Details</Text>
                            <TouchableOpacity
                                className="flex-row items-center bg-gray-100 dark:bg-gray-800 px-3 py-1.5 rounded-full"
                                onPress={() => navigation.navigate('EditProfessional', { profesionalData: profesional })}
                            >
                                <Icon name="pencil" size={14} color={isDarkMode ? '#e5e7eb' : '#374151'} />
                                <Text className="ml-1 text-sm font-medium text-gray-700 dark:text-gray-300">Edit</Text>
                            </TouchableOpacity>
                        </View>
                        <View className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm overflow-hidden">
                            {profesional ? (
                                <>
                                    <DetailRow label="Title" value={profesional.title} />
                                    <DetailRow label="Experience" value={profesional.experience ? `${profesional.experience} years` : undefined} />
                                    <DetailRow label="Skills" value={profesional.skills} />
                                    <DetailRow label="Education" value={profesional.education} />
                                    <DetailRow label="Notice Period" value={profesional.noticePeriod ? `${profesional.noticePeriod} days` : undefined} />
                                </>
                            ) : (
                                <Text className="text-sm text-gray-500 dark:text-gray-400 italic text-center py-4">No professional details added yet.</Text>
                            )}
                        </View>
                    </View>
                )}

                {/* Settings/Options List */}
                <View className="mt-8 px-6 mb-8">
                    <View className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
                        <TouchableOpacity
                            className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-700"
                            onPress={() => navigation.navigate('Applied')}
                        >
                            <View className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-full items-center justify-center mr-4">
                                <Icon name="briefcase-outline" size={20} color={isDarkMode ? '#93c5fd' : '#3b82f6'} />
                            </View>
                            <Text className="flex-1 text-base font-medium text-gray-900 dark:text-white">Applied Jobs</Text>
                            <Icon name="chevron-forward" size={20} color="#9ca3af" />
                        </TouchableOpacity>

                        <TouchableOpacity className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-700">
                            <View className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full items-center justify-center mr-4">
                                <Icon name="settings-outline" size={20} color={isDarkMode ? '#e5e7eb' : '#374151'} />
                            </View>
                            <Text className="flex-1 text-base font-medium text-gray-900 dark:text-white">Account Settings</Text>
                            <Icon name="chevron-forward" size={20} color="#9ca3af" />
                        </TouchableOpacity>

                        <TouchableOpacity className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-700">
                            <View className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full items-center justify-center mr-4">
                                <Icon name="document-text-outline" size={20} color={isDarkMode ? '#e5e7eb' : '#374151'} />
                            </View>
                            <Text className="flex-1 text-base font-medium text-gray-900 dark:text-white">My Resume</Text>
                            <Icon name="chevron-forward" size={20} color="#9ca3af" />
                        </TouchableOpacity>

                        <TouchableOpacity className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-700">
                            <View className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full items-center justify-center mr-4">
                                <Icon name="help-circle-outline" size={20} color={isDarkMode ? '#e5e7eb' : '#374151'} />
                            </View>
                            <Text className="flex-1 text-base font-medium text-gray-900 dark:text-white">Help & Support</Text>
                            <Icon name="chevron-forward" size={20} color="#9ca3af" />
                        </TouchableOpacity>

                        <TouchableOpacity
                            className="flex-row items-center px-4 py-4"
                            onPress={handleLogout}
                        >
                            <View className="w-10 h-10 bg-red-50 dark:bg-red-900/20 rounded-full items-center justify-center mr-4">
                                <Icon name="log-out-outline" size={20} color="#ef4444" />
                            </View>
                            <Text className="flex-1 text-base font-medium text-red-500">Log Out</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};
