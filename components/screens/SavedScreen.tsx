import { View, Text, useColorScheme, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useCallback } from 'react';
import { useAppSelector, useAppDispatch } from '../../redux/hooks';
import { fetchSavedJobs } from '../../redux/slices/savedSlice';

const formatSalary = (salary: number | null) => {
    if (!salary) return "Not disclosed";
    if (salary >= 100000) return `₹${(salary / 1000).toFixed(0)}K`;
    if (salary >= 1000) return `₹${(salary / 1000).toFixed(0)}K`;
    return `₹${salary}`;
};

const timeAgo = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays}d ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)}w ago`;
    return `${Math.floor(diffDays / 30)}mo ago`;
};

export const SavedScreen = ({ navigation }: { navigation: any }) => {
    const isDarkMode = useColorScheme() === 'dark';
    const dispatch = useAppDispatch();
    const { jobs: savedJobs, loading, error } = useAppSelector((state) => state.saved);

    const loadSavedJobs = useCallback(() => {
        dispatch(fetchSavedJobs());
    }, [dispatch]);

    useEffect(() => {
        loadSavedJobs();
    }, [loadSavedJobs]);

    const onRefresh = () => {
        loadSavedJobs();
    };

    const renderSkeleton = () => (
        <View className="px-5 pt-4">
            {[1, 2, 3, 4].map((item) => (
                <View key={item} className="mb-3 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-100 dark:border-gray-700/50">
                    <View className="flex-row items-center justify-between mb-3">
                        <View className="h-6 w-48 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
                        <View className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
                    </View>
                    <View className="flex-row items-center mb-4">
                        <View className="h-4 w-24 bg-gray-200 dark:bg-gray-700 rounded-md mr-4 animate-pulse" />
                        <View className="h-4 w-20 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
                    </View>
                    <View className="h-4 w-full bg-gray-200 dark:bg-gray-700 rounded-md mb-2 animate-pulse" />
                    <View className="h-4 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-md mb-4 animate-pulse" />
                    <View className="flex-row gap-2">
                        <View className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
                        <View className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
                    </View>
                </View>
            ))}
        </View>
    );

    const renderEmpty = () => {
        if (loading) return null;
        if (error) {
            return (
                <View className="flex-1 items-center justify-center py-20 px-6">
                    <Text className="text-red-500 dark:text-red-400 text-center mb-4">{error}</Text>
                    <TouchableOpacity onPress={loadSavedJobs} className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <Text className="text-blue-600 dark:text-blue-400 font-medium">Retry</Text>
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <View className="flex-1 items-center justify-center py-20 px-6">
                <Text className="text-5xl mb-4">🔖</Text>
                <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    No Saved Jobs Yet
                </Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400 text-center leading-5">
                    Jobs you save will appear here.{'\n'}Start exploring and bookmark jobs you like!
                </Text>
            </View>
        );
    };

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity
            onPress={() => navigation.navigate("Job", { id: item.id || item._id, job: item })}
            className="mx-5 mb-3 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-100 dark:border-gray-700/50"
        >
            <View className="flex-row items-center justify-between mb-2">
                <Text className="text-lg font-semibold text-gray-900 dark:text-white flex-1 mr-3" numberOfLines={1}>
                    {item.title || 'Untitled Job'}
                </Text>
                {item.createdAt && (
                    <Text className="text-xs text-gray-400 dark:text-gray-500">
                        {timeAgo(item.createdAt)}
                    </Text>
                )}
            </View>

            <View className="flex-row items-center mb-3">
                {item.location && (
                    <>
                        <Text className="text-sm text-gray-500 dark:text-gray-400">
                            📍 {item.location}
                        </Text>
                        <Text className="text-sm text-gray-300 dark:text-gray-600 mx-2">·</Text>
                    </>
                )}
                <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {formatSalary(item.salary)}
                </Text>
            </View>

            {item.description && (
                <Text className="text-sm text-gray-500 dark:text-gray-400 mb-3 leading-5" numberOfLines={2}>
                    {item.description.trim()}
                </Text>
            )}

            <View className="flex-row items-center justify-between">
                <View className="flex-row flex-wrap flex-1 gap-1">
                    {item.tags?.slice(0, 3).map((tag: string, index: number) => (
                        <View key={index} className="bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-full">
                            <Text className="text-xs font-medium text-blue-600 dark:text-blue-400">{tag}</Text>
                        </View>
                    ))}
                    {item.tags?.length > 3 && (
                        <View className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                            <Text className="text-xs text-gray-500 dark:text-gray-400">+{item.tags.length - 3}</Text>
                        </View>
                    )}
                </View>
                {item.vacancy !== undefined && (
                    <View className="flex-row items-center ml-3">
                        <Text className="text-xs text-gray-400 dark:text-gray-500">{item.vacancy} open</Text>
                    </View>
                )}
            </View>
        </TouchableOpacity>
    );

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-900" edges={['top']}>
            <View className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 mb-2">
                <Text className="text-2xl font-bold text-gray-900 dark:text-white">Saved Jobs</Text>
            </View>

            {loading ? (
                renderSkeleton()
            ) : (
                <FlatList
                    data={savedJobs}
                    keyExtractor={(item, index) => item.id || item._id || index.toString()}
                    renderItem={renderItem}
                    ListEmptyComponent={renderEmpty}
                    refreshControl={
                        <RefreshControl refreshing={loading} onRefresh={onRefresh} tintColor={isDarkMode ? "#60a5fa" : "#3b82f6"} />
                    }
                    contentContainerStyle={savedJobs.length === 0 ? { flex: 1 } : { paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </SafeAreaView>
    );
};
