import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState, useEffect } from 'react';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../utils/axios/axios';
import { useAppSelector, useAppDispatch } from '../../redux/hooks';
import { saveJob } from '../../redux/slices/savedSlice';

export const JobScreen = ({ route, navigation }: { route: any, navigation: any }) => {
    const { id, job: initialJob } = route.params;
    const isDarkMode = useColorScheme() === 'dark';
    const dispatch = useAppDispatch();

    const [job, setJob] = useState<any>(initialJob || null);
    const [loading, setLoading] = useState(!initialJob);
    const [error, setError] = useState<string | null>(null);

    // Derive saving & isSaved from Redux saved slice
    const { saving, saveError, jobs: savedJobs } = useAppSelector((state) => state.saved);
    const isSaved = savedJobs.some((j) => j.id === id);

    useEffect(() => {
        const fetchJob = async () => {
            try {
                if (!initialJob) setLoading(true);
                const response = await api.get(`/job/${id}`);
                const fetchedJob = response.data?.job || response.data;
                setJob((prev: any) => ({ ...prev, ...fetchedJob }));
            } catch (err: any) {
                console.error('Job Fetch Error:', err);
                setError(err?.response?.data?.message || 'Failed to load job details');
            } finally {
                setLoading(false);
            }
        };
        fetchJob();
    }, [id]);

    const handleApply = () => {
        navigation.navigate('Apply', { jobId: id, jobTitle: job?.title || 'Job Application' });
    };

    const handleSave = () => {
        if (isSaved) return;
        dispatch(saveJob({ jobId: id, job }))
            .unwrap()
            .then(() => {
                Alert.alert("Success", "Job saved successfully");
            })
            .catch((err: string) => {
                Alert.alert("Error", err);
            });
    };

    if (loading) {
        return (
            <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
                <View className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                    <View className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-800 mr-4 animate-pulse" />
                    <View className="h-6 w-32 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />
                </View>
                <View className="flex-1 px-5 pt-4">
                    <View className="h-8 w-64 bg-gray-200 dark:bg-gray-800 rounded-lg mb-4 animate-pulse" />
                    <View className="h-5 w-48 bg-gray-200 dark:bg-gray-800 rounded-lg mb-6 animate-pulse" />
                    <View className="flex-row gap-2 mb-8">
                        <View className="h-8 w-20 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse" />
                        <View className="h-8 w-24 bg-gray-200 dark:bg-gray-800 rounded-full animate-pulse" />
                    </View>
                    <View className="h-6 w-32 bg-gray-200 dark:bg-gray-800 rounded-lg mb-4 animate-pulse" />
                    <View className="h-4 w-full bg-gray-200 dark:bg-gray-800 rounded-lg mb-2 animate-pulse" />
                    <View className="h-4 w-11/12 bg-gray-200 dark:bg-gray-800 rounded-lg mb-2 animate-pulse" />
                    <View className="h-4 w-4/5 bg-gray-200 dark:bg-gray-800 rounded-lg animate-pulse" />
                </View>
            </SafeAreaView>
        );
    }

    if (error || !job) {
        return (
            <SafeAreaView className="flex-1 bg-white dark:bg-gray-900 justify-center items-center px-4">
                <Text className="text-red-500 dark:text-red-400 text-center mb-4">{error || 'Job not found'}</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} className="px-4 py-2 bg-gray-200 dark:bg-gray-800 rounded-lg">
                    <Text className="text-gray-800 dark:text-gray-200 font-medium">Go Back</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
            {/* Header */}
            <View className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-800 justify-between">
                <View className="flex-row items-center flex-1">
                    <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                        <Icon name="arrow-back" size={24} color={isDarkMode ? '#fff' : '#000'} />
                    </TouchableOpacity>
                    <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1" numberOfLines={1}>
                        Job Details
                    </Text>
                </View>
                <TouchableOpacity onPress={handleSave} disabled={saving || isSaved} className="ml-2">
                    {saving ? (
                        <ActivityIndicator size="small" color={isDarkMode ? '#60a5fa' : '#3b82f6'} />
                    ) : (
                        <Icon 
                            name={isSaved ? "bookmark" : "bookmark-outline"} 
                            size={24} 
                            color={isSaved ? (isDarkMode ? '#60a5fa' : '#3b82f6') : (isDarkMode ? '#fff' : '#000')} 
                        />
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 px-5 pt-4 pb-20">
                <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                    {job.title || job.role || job.position || 'Untitled Job'}
                </Text>
                
                <View className="flex-row items-center mb-4">
                    <Icon name="location-outline" size={16} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                    <Text className="text-gray-500 dark:text-gray-400 ml-1 mr-4">{job.location}</Text>
                    
                    {job.salary && (
                        <>
                            <Icon name="cash-outline" size={16} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                            <Text className="text-gray-500 dark:text-gray-400 ml-1">₹{job.salary}</Text>
                        </>
                    )}
                </View>

                <View className="flex-row flex-wrap gap-2 mb-6">
                    {job.tags?.map((tag: string, index: number) => (
                        <View key={index} className="bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-full">
                            <Text className="text-sm font-medium text-blue-600 dark:text-blue-400">{tag}</Text>
                        </View>
                    ))}
                </View>

                <Text className="text-lg font-bold text-gray-900 dark:text-white mb-2">Description</Text>
                <Text className="text-base text-gray-600 dark:text-gray-300 leading-6 mb-6">
                    {job.description}
                </Text>

                {job.vacancy !== undefined && (
                    <View className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl mb-6">
                        <Text className="text-gray-700 dark:text-gray-200 font-medium">
                            Openings: {job.vacancy}
                        </Text>
                    </View>
                )}
            </ScrollView>

            {/* Bottom Apply Bar */}
            <View className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 absolute bottom-0 left-0 right-0">
                <TouchableOpacity 
                    onPress={handleApply}
                    disabled={job.applied}
                    className={`py-4 rounded-xl items-center shadow-sm ${job.applied ? 'bg-gray-400 dark:bg-gray-700' : 'bg-blue-600 dark:bg-blue-500'}`}
                >
                    <Text className="text-white font-bold text-lg">{job.applied ? 'Already Applied' : 'Apply Now'}</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};
