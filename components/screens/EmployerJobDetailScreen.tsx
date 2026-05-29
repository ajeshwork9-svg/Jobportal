import { View, Text, useColorScheme, ScrollView, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppSelector } from '../../redux/hooks';

const formatSalary = (salary: number | null | undefined) => {
    if (!salary) return "Not disclosed";
    return `₹${salary.toLocaleString()}`;
};

export const EmployerJobDetailScreen = ({ route, navigation }: { route: any, navigation: any }) => {
    const { job: routeJob } = route.params;
    const isDarkMode = useColorScheme() === 'dark';

    // Get the latest job data from Redux to automatically reflect edits
    const reduxJob = useAppSelector(state => 
        state.employerJob.jobs.find(j => j.id === routeJob.id)
    );
    const job = reduxJob || routeJob;

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
            {/* Custom Header */}
            <View className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Icon name="arrow-back" size={24} color={isDarkMode ? '#fff' : '#000'} />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1" numberOfLines={1}>Job Details</Text>
                <TouchableOpacity
                    onPress={() => navigation.navigate('EmployerJobEditor', { jobId: job.id })}
                    className="ml-2 w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 items-center justify-center"
                >
                    <Icon name="create-outline" size={20} color="#3b82f6" />
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false}>
                {/* Status Badge */}
                <View className="flex-row mb-4">
                    <View className={`px-3 py-1 rounded-full ${job.available !== false ? 'bg-green-50 dark:bg-green-900/30' : 'bg-red-50 dark:bg-red-900/30'}`}>
                        <Text className={`text-xs font-bold uppercase tracking-wider ${job.available !== false ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                            {job.available !== false ? 'Active Listing' : 'Closed'}
                        </Text>
                    </View>
                </View>

                {/* Title */}
                <Text className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{job.title}</Text>

                {/* Quick Info */}
                <View className="flex-row flex-wrap gap-y-3 mb-8">
                    <View className="flex-row items-center mr-6">
                        <Icon name="location-outline" size={18} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                        <Text className="text-gray-600 dark:text-gray-400 ml-1.5 font-medium">{job.location || 'Remote'}</Text>
                    </View>
                    <View className="flex-row items-center mr-6">
                        <Icon name="cash-outline" size={18} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                        <Text className="text-gray-600 dark:text-gray-400 ml-1.5 font-medium">{formatSalary(job.salary)}</Text>
                    </View>
                    <View className="flex-row items-center">
                        <Icon name="people-outline" size={18} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                        <Text className="text-gray-600 dark:text-gray-400 ml-1.5 font-medium">{job.vacancy || 0} Vacancies</Text>
                    </View>
                </View>

                {/* Section: Description */}
                <View className="mb-8">
                    <Text className="text-lg font-bold text-gray-900 dark:text-white mb-3">Description</Text>
                    <Text className="text-base text-gray-600 dark:text-gray-400 leading-6">
                        {job.description || 'No description provided.'}
                    </Text>
                </View>

                {/* Section: Tags */}
                {job.tags && job.tags.length > 0 && (
                    <View className="mb-8">
                        <Text className="text-lg font-bold text-gray-900 dark:text-white mb-3">Tags & Skills</Text>
                        <View className="flex-row flex-wrap gap-2">
                            {job.tags.map((tag: string, index: number) => (
                                <View key={index} className="bg-blue-50 dark:bg-blue-900/30 px-4 py-2 rounded-xl">
                                    <Text className="text-blue-600 dark:text-blue-400 font-medium">{tag}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                )}

                {/* Section: Applications Stat */}
                <TouchableOpacity 
                    onPress={() => navigation.navigate('Applied')}
                    className="bg-gray-50 dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 flex-row items-center mb-10"
                >
                    <View className="w-12 h-12 bg-blue-100 dark:bg-blue-900 rounded-full items-center justify-center mr-4">
                        <Icon name="people" size={24} color="#3b82f6" />
                    </View>
                    <View className="flex-1">
                        <Text className="text-lg font-bold text-gray-900 dark:text-white">{job.applications?.length || 0} Applications</Text>
                        <Text className="text-gray-500 dark:text-gray-400">Manage all candidates for this job</Text>
                    </View>
                    <Icon name="chevron-forward" size={20} color="#9ca3af" />
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
};
