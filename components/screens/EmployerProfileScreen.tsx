import { View, Text, TouchableOpacity, useColorScheme, ScrollView } from 'react-native';
import { useAuth } from '../../context/AuthContext';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { logout as logoutAction } from '../../redux/slices/userSlice';
import { fetchEmployerJobs } from '../../redux/slices/employerJobSlice';
import Icon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useCallback, useMemo } from 'react';

export const EmployerProfileScreen = () => {
    const isDarkMode = useColorScheme() === 'dark';
    const { logout } = useAuth();
    const dispatch = useAppDispatch();
    const { user } = useAppSelector((state) => state.user);
    const { jobs, loading } = useAppSelector((state) => state.employerJob);

    // Fetch employer jobs on mount so we have stats
    const loadJobs = useCallback(() => {
        dispatch(fetchEmployerJobs());
    }, [dispatch]);

    useEffect(() => {
        // Only fetch if jobs aren't loaded yet
        if (jobs.length === 0) {
            loadJobs();
        }
    }, [loadJobs, jobs.length]);

    const handleLogout = async () => {
        await logout();
        dispatch(logoutAction());
    };

    // Compute stats from employer job data
    const totalJobsPosted = jobs.length;
    const totalApplications = useMemo(() => {
        return jobs.reduce((sum, job) => sum + (job.applications?.length || 0), 0);
    }, [jobs]);

    const displayName = user?.name || 'Employer';
    const displayEmail = user?.email || 'No email provided';
    const initials = displayName
        .split(' ')
        .map((n: string) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

    return (
        <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
            <ScrollView showsVerticalScrollIndicator={false}>
                {/* Header */}
                <View className="px-6 pt-6 pb-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
                    <Text className="text-3xl font-bold text-gray-900 dark:text-white">Profile</Text>
                </View>

                {/* Profile Info */}
                <View className="items-center mt-8 px-6">
                    <View className="w-24 h-24 bg-blue-100 dark:bg-blue-900 rounded-full items-center justify-center mb-4 border-4 border-white dark:border-gray-800 shadow-sm">
                        <Text className="text-2xl font-bold text-blue-600 dark:text-blue-300">{initials}</Text>
                    </View>

                    <Text className="text-2xl font-bold text-gray-900 dark:text-white">
                        {displayName}
                    </Text>
                    <Text className="text-base text-gray-500 dark:text-gray-400 mt-1">
                        {displayEmail}
                    </Text>

                    <View className="mt-3 px-4 py-1.5 bg-green-100 dark:bg-green-900/50 rounded-full">
                        <Text className="text-green-700 dark:text-green-300 font-bold text-xs uppercase tracking-wider">
                            EMPLOYER
                        </Text>
                    </View>
                </View>

                {/* Stats Cards */}
                <View className="flex-row px-6 mt-8 gap-4">
                    <View className="flex-1 bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700/50 items-center">
                        <View className="w-12 h-12 bg-blue-50 dark:bg-blue-900/30 rounded-full items-center justify-center mb-3">
                            <Icon name="briefcase-outline" size={24} color={isDarkMode ? '#93c5fd' : '#3b82f6'} />
                        </View>
                        {loading ? (
                            <View className="h-8 w-10 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse mb-1" />
                        ) : (
                            <Text className="text-3xl font-bold text-gray-900 dark:text-white">
                                {totalJobsPosted}
                            </Text>
                        )}
                        <Text className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">
                            Jobs Posted
                        </Text>
                    </View>

                    <View className="flex-1 bg-white dark:bg-gray-800 rounded-2xl p-5 shadow-sm border border-gray-100 dark:border-gray-700/50 items-center">
                        <View className="w-12 h-12 bg-amber-50 dark:bg-amber-900/30 rounded-full items-center justify-center mb-3">
                            <Icon name="people-outline" size={24} color={isDarkMode ? '#fbbf24' : '#f59e0b'} />
                        </View>
                        {loading ? (
                            <View className="h-8 w-10 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse mb-1" />
                        ) : (
                            <Text className="text-3xl font-bold text-gray-900 dark:text-white">
                                {totalApplications}
                            </Text>
                        )}
                        <Text className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">
                            Applications
                        </Text>
                    </View>
                </View>

                {/* Settings/Options List */}
                <View className="mt-8 px-6 pb-8">
                    <View className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm overflow-hidden">
                        <TouchableOpacity className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-700">
                            <View className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full items-center justify-center mr-4">
                                <Icon name="settings-outline" size={20} color={isDarkMode ? '#e5e7eb' : '#374151'} />
                            </View>
                            <Text className="flex-1 text-base font-medium text-gray-900 dark:text-white">Account Settings</Text>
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
