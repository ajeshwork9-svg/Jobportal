import { View, Text, useColorScheme, FlatList, TouchableOpacity, RefreshControl, SectionList, Image, Button } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useCallback, useMemo, useState } from 'react';
import { useAppSelector, useAppDispatch } from '../../redux/hooks';
import { fetchEmployerJobs } from '../../redux/slices/employerJobSlice';
import type { JobApplication, EmployerJob } from '../../redux/slices/employerJobSlice';
import Icon from 'react-native-vector-icons/Ionicons';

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

const statusConfig: Record<string, { bg: string; text: string; icon: string; label: string }> = {
    PENDING: {
        bg: 'bg-amber-50 dark:bg-amber-900/30',
        text: 'text-amber-600 dark:text-amber-400',
        icon: 'time-outline',
        label: 'Pending',
    },
    ACCEPTED: {
        bg: 'bg-green-50 dark:bg-green-900/30',
        text: 'text-green-600 dark:text-green-400',
        icon: 'checkmark-circle-outline',
        label: 'Accepted',
    },
    REJECTED: {
        bg: 'bg-red-50 dark:bg-red-900/30',
        text: 'text-red-600 dark:text-red-400',
        icon: 'close-circle-outline',
        label: 'Rejected',
    },
};

interface ApplicationWithJob extends JobApplication {
    jobTitle: string;
    jobId: string;
}

export const EmployerAppliedScreen = ({ navigation }: { navigation: any }) => {
    const isDarkMode = useColorScheme() === 'dark';
    const dispatch = useAppDispatch();
    const [status, setStatus] = useState("PENDING")
    const { jobs, loading, error } = useAppSelector((state) => state.employerJob);

    const loadData = useCallback(() => {
        dispatch(fetchEmployerJobs());
    }, [dispatch]);

    useEffect(() => {
        loadData();
    }, [loadData]);


    // Flatten all applications from all jobs into sections grouped by job
    const sections = useMemo(() => {
        return jobs
            .filter((job) => job.applications && job.applications.length > 0)
            .map((job) => ({
                title: job.title,
                jobId: job.id,
                data: job.applications,
            }));
    }, [jobs]);

    const totalApplications = useMemo(() => {
        return sections.reduce((sum, section) => sum + section.data.length, 0);
    }, [sections]);

    // const handleApplicationStatusChange = async()=>{{

    // }}

    const renderSkeleton = () => (
        <View className="px-5 pt-4">
            {[1, 2, 3].map((item) => (
                <View key={item} className="mb-4 rounded-3xl bg-white dark:bg-gray-800/90 border border-gray-100 dark:border-gray-700 overflow-hidden">
                    <View className="p-5 pb-3 flex-row items-start">
                        <View className="w-14 h-14 bg-gray-200 dark:bg-gray-700 rounded-full mr-4 animate-pulse" />
                        <View className="flex-1">
                            <View className="h-5 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-md mb-2 animate-pulse" />
                            <View className="h-3 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-md mb-2 animate-pulse" />
                            <View className="h-3 w-2/3 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
                        </View>
                    </View>
                    <View className="px-5 py-3 bg-gray-50 dark:bg-gray-800/50">
                        <View className="flex-row flex-wrap gap-y-3 mb-3">
                            <View className="w-1/2 pr-2"><View className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" /></View>
                            <View className="w-1/2 pl-2"><View className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" /></View>
                            <View className="w-1/2 pr-2"><View className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" /></View>
                            <View className="w-1/2 pl-2"><View className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" /></View>
                        </View>
                        <View className="flex-row gap-2">
                            <View className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
                            <View className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
                            <View className="h-6 w-16 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
                        </View>
                    </View>
                    <View className="px-5 py-3 flex-row justify-between items-center border-t border-gray-100 dark:border-gray-700/50">
                        <View className="h-6 w-20 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse" />
                        <View className="h-4 w-16 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse" />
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
                    <TouchableOpacity onPress={loadData} className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                        <Text className="text-blue-600 dark:text-blue-400 font-medium">Retry</Text>
                    </TouchableOpacity>
                </View>
            );
        }
        return (
            <View className="flex-1 items-center justify-center py-20 px-6">
                <Text className="text-5xl mb-4">📭</Text>
                <Text className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    No Applications Yet
                </Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400 text-center leading-5">
                    When candidates apply to your jobs,{'\n'}their applications will appear here.
                </Text>
            </View>
        );
    };

    const renderSectionHeader = ({ section }: { section: { title: string; data: JobApplication[] } }) => (
        <View className="px-5 pt-4 pb-2 bg-white dark:bg-gray-900">
            <View className="flex-row items-center justify-between">
                <Text className="text-base font-bold text-gray-900 dark:text-white flex-1 mr-2" numberOfLines={1}>
                    {section.title}
                </Text>
                <View className="bg-blue-50 dark:bg-blue-900/30 px-2.5 py-0.5 rounded-full">
                    <Text className="text-xs font-bold text-blue-600 dark:text-blue-400">
                        {section.data.length} {section.data.length === 1 ? 'applicant' : 'applicants'}
                    </Text>
                </View>
            </View>
        </View>
    );

    const renderItem = ({ item }: { item: JobApplication }) => {
        const status = statusConfig[item.status] || statusConfig.PENDING;
        const user = item.user || {};
        const personal = user.personal || {};
        const professional = user.professional || {};
        const name = user.name || 'Unknown Candidate';

        // Location
        const location = [personal.city, personal.state].filter(Boolean).join(', ') || 'Location not specified';

        // Avatar or Initials
        const avatarUrl = personal.avatar;
        const initials = name
            .split(' ')
            .filter(Boolean)
            .map((n) => n[0])
            .join('')
            .toUpperCase()
            .slice(0, 2) || 'U';

        // Safe skills parsing
        let skillsArray: string[] = [];
        if (Array.isArray(professional.skills)) {
            skillsArray = professional.skills;
        } else if (typeof professional.skills === 'string') {
            skillsArray = professional.skills.split(',').map((s: string) => s.trim()).filter(Boolean);
        }

        return (
            <TouchableOpacity
                onPress={() => navigation.navigate('EmployerApplicationDetail', { application: item })}
                className="mx-5 mb-4 rounded-3xl bg-white dark:bg-gray-800/90 shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden"
                style={{ elevation: 2 }}
            >
                {/* Header Section: Avatar, Name, Status */}
                <View className="flex-row items-start justify-between p-5 pb-3">
                    <View className="flex-row items-center flex-1">
                        {avatarUrl ? (
                            <Image
                                source={{ uri: avatarUrl }}
                                className="w-14 h-14 rounded-full bg-gray-100 dark:bg-gray-800 mr-4"
                                resizeMode="cover"
                            />
                        ) : (
                            <View className="w-14 h-14 bg-indigo-100 dark:bg-indigo-900/40 rounded-full items-center justify-center mr-4">
                                <Text className="text-lg font-bold text-indigo-600 dark:text-indigo-400">{initials}</Text>
                            </View>
                        )}
                        <View className="flex-1 pr-2">
                            <Text className="text-lg font-bold text-gray-900 dark:text-white mb-0.5" numberOfLines={1}>
                                {name}
                            </Text>
                            <Text className="text-sm text-gray-500 dark:text-gray-400" numberOfLines={1}>
                                {professional.title || 'No Title Specified'}
                            </Text>
                            {/* Experience and Education */}
                            <View className="flex-row items-center mt-1">
                                <Icon name="briefcase-outline" size={12} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                                <Text className="text-xs text-gray-500 dark:text-gray-400 ml-1 mr-3">
                                    {professional.experience !== undefined && professional.experience !== null ? `${professional.experience} yrs` : 'Fresher'}
                                </Text>
                                {professional.education && (
                                    <>
                                        <Icon name="school-outline" size={12} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                                        <Text className="text-xs text-gray-500 dark:text-gray-400 ml-1 flex-1" numberOfLines={1}>
                                            {professional.education}
                                        </Text>
                                    </>
                                )}
                            </View>
                        </View>
                    </View>
                </View>

                {/* Details Section */}
                <View className="px-5 py-4 bg-gray-50 dark:bg-gray-800/50">
                    {/* Key Info Row */}
                    <View className="flex-row flex-wrap gap-y-3 mb-4">
                        <View className="w-1/2 flex-row items-center pr-2">
                            <Icon name="location-outline" size={14} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                            <Text className="text-sm text-gray-600 dark:text-gray-300 ml-1.5 flex-1" numberOfLines={1}>
                                {location}
                            </Text>
                        </View>
                        <View className="w-1/2 flex-row items-center pl-2">
                            <Icon name="cash-outline" size={14} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                            <Text className="text-sm text-gray-600 dark:text-gray-300 ml-1.5 flex-1" numberOfLines={1}>
                                {professional.expectedSalary
                                    ? `₹${professional.expectedSalary >= 1000 ? `${(professional.expectedSalary / 1000).toFixed(0)}K` : professional.expectedSalary}`
                                    : 'Not specified'}
                            </Text>
                        </View>
                        <View className="w-1/2 flex-row items-center pr-2">
                            <Icon name="calendar-outline" size={14} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                            <Text className="text-sm text-gray-600 dark:text-gray-300 ml-1.5 flex-1" numberOfLines={1}>
                                {professional.noticePeriod !== undefined && professional.noticePeriod !== null
                                    ? `${professional.noticePeriod} Days Notice`
                                    : 'Notice Not set'}
                            </Text>
                        </View>
                        <View className="w-1/2 flex-row items-center pl-2">
                            <Icon name="mail-outline" size={14} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                            <Text className="text-sm text-gray-600 dark:text-gray-300 ml-1.5 flex-1" numberOfLines={1}>
                                {user.email || 'No email'}
                            </Text>
                        </View>
                    </View>

                    {/* Skills */}
                    {skillsArray.length > 0 && (
                        <View className="flex-row flex-wrap gap-2">
                            {skillsArray.slice(0, 4).map((skill: string, index: number) => (
                                <View key={index} className="bg-indigo-50 dark:bg-indigo-900/30 px-2.5 py-1 rounded-md border border-indigo-100 dark:border-indigo-800/50">
                                    <Text className="text-xs font-medium text-indigo-700 dark:text-indigo-400">{skill}</Text>
                                </View>
                            ))}
                            {skillsArray.length > 4 && (
                                <View className="bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-md border border-gray-200 dark:border-gray-600">
                                    <Text className="text-xs font-medium text-gray-600 dark:text-gray-300">+{skillsArray.length - 4}</Text>
                                </View>
                            )}
                        </View>
                    )}
                </View>

                {/* Footer Section */}
                <View className="px-5 py-3 flex-row items-center justify-between border-t border-gray-100 dark:border-gray-700/50">
                    <View className="flex-row items-center">
                        <View className={`px-3 py-1 rounded-full ${status.bg}`}>
                            <Text className={`text-xs font-bold ${status.text}`}>• {status.label}</Text>
                        </View>
                        {item.resumeUrl && (
                            <View className="ml-2 bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-full flex-row items-center">
                                <Icon name="document-text" size={12} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                                <Text className="text-xs font-medium text-gray-600 dark:text-gray-300 ml-1">Resume</Text>
                            </View>
                        )}
                    </View>
                    {item.createdAt && (
                        <Text className="text-xs font-medium text-gray-400 dark:text-gray-500">
                            {timeAgo(item.createdAt)}
                        </Text>
                    )}
                </View>

            </TouchableOpacity>
        );

    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: isDarkMode ? '#111827' : '#ffffff' }} edges={['top']}>
            {/* Header */}
            <View className="px-5 py-4 border-b border-gray-100 dark:border-gray-800">
                <Text className="text-2xl font-bold text-gray-900 dark:text-white">Applications</Text>
                <Text className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                    {totalApplications} {totalApplications === 1 ? 'application' : 'applications'} received
                </Text>
            </View>

            {loading ? (
                renderSkeleton()
            ) : sections.length === 0 ? (
                renderEmpty()
            ) : (
                <View style={{ flex: 1 }}>
                    <SectionList
                        sections={sections}
                        keyExtractor={(item) => item.id}
                        renderItem={renderItem}
                        renderSectionHeader={renderSectionHeader}
                        refreshControl={
                            <RefreshControl
                                refreshing={loading}
                                onRefresh={loadData}
                                tintColor={isDarkMode ? "#60a5fa" : "#3b82f6"}
                            />
                        }
                        contentContainerStyle={{ paddingBottom: 20 }}
                        showsVerticalScrollIndicator={false}
                        stickySectionHeadersEnabled={false}
                    />
                </View>
            )}
        </SafeAreaView>
    );
};
