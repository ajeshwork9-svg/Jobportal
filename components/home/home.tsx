import { useAuth } from "../../context/AuthContext";
import { View, Text, TouchableOpacity, FlatList, ActivityIndicator, useColorScheme, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect, useCallback } from "react";
import api from "../../utils/axios/axios";

interface Job {
    id: string;
    title: string;
    description: string;
    location: string;
    salary: number | null;
    createdAt: string;
    vacancy: number;
    available: boolean;
    views: number;
    tags: string[];
}

interface Pagination {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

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

const JobCard = ({ job }: { job: Job }) => {
    const isDarkMode = useColorScheme() === 'dark';

    return (
        <View className="mx-5 mb-3 px-5 py-4 rounded-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-100 dark:border-gray-700/50">
            {/* Header */}

            <View className="flex-row items-center justify-between mb-2">
                <Text className="text-lg font-semibold text-gray-900 dark:text-white flex-1 mr-3" numberOfLines={1}>
                    {job.title}
                </Text>
                <Text className="text-xs text-gray-400 dark:text-gray-500">
                    {timeAgo(job.createdAt)}
                </Text>
            </View>

            {/* Location & Salary */}
            <View className="flex-row items-center mb-3">
                <Text className="text-sm text-gray-500 dark:text-gray-400">
                    📍 {job.location}
                </Text>
                <Text className="text-sm text-gray-300 dark:text-gray-600 mx-2">·</Text>
                <Text className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {formatSalary(job.salary)}
                </Text>
            </View>

            {/* Description */}
            <Text className="text-sm text-gray-500 dark:text-gray-400 mb-3 leading-5" numberOfLines={2}>
                {job.description.trim()}
            </Text>

            {/* Footer: Tags + Meta */}
            <View className="flex-row items-center justify-between">
                <View className="flex-row flex-wrap flex-1 gap-1">
                    {job.tags.slice(0, 3).map((tag, index) => (
                        <View key={index} className="bg-blue-50 dark:bg-blue-900/30 px-2.5 py-1 rounded-full">
                            <Text className="text-xs font-medium text-blue-600 dark:text-blue-400">{tag}</Text>
                        </View>
                    ))}
                    {job.tags.length > 3 && (
                        <View className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
                            <Text className="text-xs text-gray-500 dark:text-gray-400">+{job.tags.length - 3}</Text>
                        </View>
                    )}
                </View>
                <View className="flex-row items-center ml-3">
                    <Text className="text-xs text-gray-400 dark:text-gray-500">{job.vacancy} open</Text>
                </View>
            </View>

        </View>
    );
};

export const Home = ({ navigation }: { navigation: any }) => {
    const isDarkMode = useColorScheme() === 'dark';
    const { logout } = useAuth();
    const [jobs, setJobs] = useState<Job[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [error, setError] = useState("");

    const fetchJobs = useCallback(async (page: number, append = false) => {
        try {
            if (page === 1 && !append) setIsLoading(true);
            if (append) setIsLoadingMore(true);

            const response = await api.get(`/job?page=${page}&limit=9`);
            const newJobs = response.data?.job || [];
            const paginationData = response.data?.pagination;

            setJobs(prev => append ? [...prev, ...newJobs] : newJobs);
            setPagination(paginationData);
            setCurrentPage(page);
            setError("");
        } catch (err: any) {
            console.error("Jobs Fetch Error:", err?.response?.data || err.message);
            setError("Couldn't load jobs. Pull down to retry.");
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
            setIsLoadingMore(false);
        }
    }, []);

    useEffect(() => {
        fetchJobs(1);
    }, [fetchJobs]);

    const onRefresh = useCallback(() => {
        setIsRefreshing(true);
        fetchJobs(1);
    }, [fetchJobs]);

    const onLoadMore = useCallback(() => {
        if (!isLoadingMore && pagination?.hasNextPage) {
            fetchJobs(currentPage + 1, true);
        }
    }, [isLoadingMore, pagination, currentPage, fetchJobs]);

    const handleLogout = async () => {
        await logout();
    };

    const renderFooter = () => {
        if (isLoadingMore) {
            return (
                <View className="py-6 items-center">
                    <ActivityIndicator size="small" color={isDarkMode ? "#60a5fa" : "#3b82f6"} />
                </View>
            );
        }
        if (pagination && !pagination.hasNextPage && jobs.length > 0) {
            return (
                <View className="py-6 items-center">
                    <Text className="text-xs text-gray-400 dark:text-gray-500">That's everything</Text>
                </View>
            );
        }
        return null;
    };

    const renderEmpty = () => {
        if (isLoading) return null;
        return (
            <View className="flex-1 items-center justify-center py-20">
                <Text className="text-5xl mb-4">🔍</Text>
                <Text className="text-lg font-semibold text-gray-900 dark:text-white">No jobs found</Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400 mt-1">Check back later for new postings</Text>
            </View>
        );
    };

    if (isLoading) {
        return (
            <View className="flex-1 bg-white dark:bg-gray-900 items-center justify-center">
                <ActivityIndicator size="large" color={isDarkMode ? "#60a5fa" : "#3b82f6"} />
                <Text className="text-sm text-gray-400 dark:text-gray-500 mt-3">Loading jobs...</Text>
            </View>
        );
    }

    return (
        <View className="flex-1 bg-white dark:bg-gray-900">
            <FlatList
                data={jobs}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <TouchableOpacity onPress={() => navigation.navigate("Job", { id: item.id, job: item })}><JobCard job={item} /></TouchableOpacity>}
                ListHeaderComponent={() => (
                    <View className="px-5 pt-4 pb-3">
                        <View className="flex-row items-center justify-between mb-1">
                            <Text className="text-3xl font-bold text-gray-900 dark:text-white">Jobs</Text>
                            <TouchableOpacity
                                className="bg-gray-100 dark:bg-gray-800 px-4 py-2 rounded-full"
                                onPress={handleLogout}
                            >
                                <Text className="text-sm font-medium text-red-500">Logout</Text>
                            </TouchableOpacity>
                        </View>
                        {pagination && (
                            <Text className="text-sm text-gray-400 dark:text-gray-500">
                                {pagination.total} positions available
                            </Text>
                        )}
                        {error ? (
                            <Text className="text-sm text-red-500 mt-2">{error}</Text>
                        ) : null}
                    </View>
                )}
                ListFooterComponent={renderFooter}
                ListEmptyComponent={renderEmpty}
                onEndReached={onLoadMore}
                onEndReachedThreshold={0.5}
                refreshControl={
                    <RefreshControl
                        refreshing={isRefreshing}
                        onRefresh={onRefresh}
                        tintColor={isDarkMode ? "#60a5fa" : "#3b82f6"}
                    />
                }
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{ paddingBottom: 80 }}
            />
        </View>
    );
};
