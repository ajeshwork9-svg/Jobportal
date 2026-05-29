import { View, Text, useColorScheme, ScrollView, TouchableOpacity, Linking, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { acceptApplication } from '../../redux/slices/applicationSlice';

export const EmployerApplicationDetailScreen = ({ route, navigation }: { route: any, navigation: any }) => {
    const [currentApplication, setCurrentApplication] = useState(route.params.application);
    const [isUpdating, setIsUpdating] = useState(false);
    const dispatch = useDispatch<any>();

    const isDarkMode = useColorScheme() === 'dark';
    const user = currentApplication.user;
    const professional = user.professional;
    const personal = user.personal;

    const handleOpenURL = (url: string | null | undefined) => {
        if (url) {
            Linking.openURL(url).catch(() => {
                Alert.alert("Error", "Could not open URL");
            });
        }
    };

    const statusConfig: Record<string, { bg: string; text: string; label: string }> = {
        PENDING: { bg: 'bg-amber-100 dark:bg-amber-900/30', text: 'text-amber-700 dark:text-amber-400', label: 'Pending Review' },
        ACCEPTED: { bg: 'bg-green-100 dark:bg-green-900/30', text: 'text-green-700 dark:text-green-400', label: 'Accepted' },
        REJECTED: { bg: 'bg-red-100 dark:bg-red-900/30', text: 'text-red-700 dark:text-red-400', label: 'Rejected' },
    };

    const status = statusConfig[currentApplication.status] || statusConfig.PENDING;

    const handleUpdateStatus = async (newStatus: 'ACCEPTED' | 'REJECTED') => {
        setIsUpdating(true);
        try {
            const result = await dispatch(acceptApplication({ id: currentApplication.id, status: newStatus })).unwrap();
            
            setCurrentApplication((prev: any) => ({
                ...prev,
                status: newStatus,
                ...(result?.application || {}),
                interview: result?.interview || result?.application?.interview || prev.interview
            }));
            
            Alert.alert("Success", `Application has been ${newStatus.toLowerCase()}`);
        } catch (error: any) {
            Alert.alert("Error", error || "Failed to update status");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: isDarkMode ? '#111827' : '#ffffff' }}>

            {/* Header */}
            <View className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Icon name="arrow-back" size={24} color={isDarkMode ? '#fff' : '#000'} />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1">Applicant Profile</Text>
            </View>

            <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false}>

                {/* Profile Header */}
                <View className="items-center py-8 bg-gray-50 dark:bg-gray-800/50">
                    <View className="w-24 h-24 bg-blue-100 dark:bg-blue-900/50 rounded-full items-center justify-center mb-4 border-4 border-white dark:border-gray-900 shadow-sm">
                        <Text className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                            {(user.name || 'U').split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2) || 'U'}

                        </Text>
                    </View>
                    <Text className="text-2xl font-bold text-gray-900 dark:text-white">{user.name}</Text>
                    <Text className="text-base text-gray-500 dark:text-gray-400 mb-4">{professional?.title || 'Job Seeker'}</Text>

                    <View className={`px-4 py-1.5 rounded-full ${status.bg}`}>
                        <Text className={`font-bold text-xs uppercase tracking-wider ${status.text}`}>{status.label}</Text>
                    </View>
                </View>

                <View className="px-6 py-8">
                    {/* Professional Info */}
                    <View className="mb-8">
                        <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Professional Overview</Text>

                        <View className="bg-gray-50 dark:bg-gray-800/50 p-5 rounded-2xl border border-gray-100 dark:border-gray-700/50">
                            <View className="flex-row items-center mb-4">
                                <View className="w-10 h-10 bg-blue-50 dark:bg-blue-900/30 rounded-full items-center justify-center mr-4">
                                    <Icon name="medal-outline" size={20} color="#3b82f6" />
                                </View>
                                <View>
                                    <Text className="text-xs text-gray-400 dark:text-gray-500 font-medium uppercase">Experience</Text>
                                    <Text className="text-base text-gray-900 dark:text-white font-semibold">{professional?.experience || 0} Years</Text>
                                </View>
                            </View>

                            <View className="flex-row items-center mb-4">
                                <View className="w-10 h-10 bg-green-50 dark:bg-green-900/30 rounded-full items-center justify-center mr-4">
                                    <Icon name="cash-outline" size={20} color="#10b981" />
                                </View>
                                <View>
                                    <Text className="text-xs text-gray-400 dark:text-gray-500 font-medium uppercase">Expected Salary</Text>
                                    <Text className="text-base text-gray-900 dark:text-white font-semibold">₹{professional?.expectedSalary?.toLocaleString() || 'Not specified'}</Text>
                                </View>
                            </View>

                            <View className="flex-row items-center">
                                <View className="w-10 h-10 bg-amber-50 dark:bg-amber-900/30 rounded-full items-center justify-center mr-4">
                                    <Icon name="calendar-outline" size={20} color="#f59e0b" />
                                </View>
                                <View>
                                    <Text className="text-xs text-gray-400 dark:text-gray-500 font-medium uppercase">Notice Period</Text>
                                    <Text className="text-base text-gray-900 dark:text-white font-semibold">{professional?.noticePeriod || 0} Days</Text>
                                </View>
                            </View>
                        </View>
                    </View>

                    {/* Skills */}
                    {(() => {
                        let skills: string[] = [];
                        if (Array.isArray(professional?.skills)) {
                            skills = professional.skills;
                        } else if (typeof professional?.skills === 'string') {
                            skills = professional.skills.split(',').map((s: string) => s.trim()).filter(Boolean);
                        }

                        if (skills.length === 0) return null;

                        return (
                            <View className="mb-8">
                                <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Skills</Text>
                                <View className="flex-row flex-wrap gap-2">
                                    {skills.map((skill: string, index: number) => (
                                        <View key={index} className="bg-blue-50 dark:bg-blue-900/30 px-4 py-2 rounded-xl">
                                            <Text className="text-blue-600 dark:text-blue-400 font-medium">{skill}</Text>
                                        </View>
                                    ))}
                                </View>
                            </View>
                        );
                    })()}

                    {/* Contact & Links */}
                    <View className="mb-8">
                        <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Contact & Links</Text>
                        <View className="gap-3">
                            <TouchableOpacity onPress={() => handleOpenURL(`mailto:${user.email}`)} className="flex-row items-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
                                <Icon name="mail-outline" size={20} color="#6b7280" />
                                <Text className="text-gray-900 dark:text-white ml-3 font-medium flex-1">{user.email}</Text>
                                <Icon name="open-outline" size={16} color="#9ca3af" />
                            </TouchableOpacity>

                            {professional?.linkedin && (
                                <TouchableOpacity onPress={() => handleOpenURL(professional.linkedin)} className="flex-row items-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
                                    <Icon name="logo-linkedin" size={20} color="#0077b5" />
                                    <Text className="text-gray-900 dark:text-white ml-3 font-medium flex-1">LinkedIn Profile</Text>
                                    <Icon name="open-outline" size={16} color="#9ca3af" />
                                </TouchableOpacity>
                            )}

                            {professional?.github && (
                                <TouchableOpacity onPress={() => handleOpenURL(professional.github)} className="flex-row items-center p-4 bg-gray-50 dark:bg-gray-800/50 rounded-2xl">
                                    <Icon name="logo-github" size={20} color="#181717" />
                                    <Text className="text-gray-900 dark:text-white ml-3 font-medium flex-1">GitHub Portfolio</Text>
                                    <Icon name="open-outline" size={16} color="#9ca3af" />
                                </TouchableOpacity>
                            )}

                            {currentApplication.resumeUrl && (
                                <TouchableOpacity onPress={() => handleOpenURL(currentApplication.resumeUrl)} className="flex-row items-center p-4 bg-blue-600 rounded-2xl shadow-sm">
                                    <Icon name="document-text" size={20} color="#fff" />
                                    <Text className="text-white ml-3 font-bold flex-1">View Full Resume</Text>
                                    <Icon name="download-outline" size={20} color="#fff" />
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>

                    {/* Bio */}
                    {personal?.bio && (
                        <View className="mb-8">
                            <Text className="text-lg font-bold text-gray-900 dark:text-white mb-3">About</Text>
                            <Text className="text-base text-gray-600 dark:text-gray-400 leading-6 italic">
                                "{personal.bio}"
                            </Text>
                        </View>
                    )}

                    {/* Interview Details */}
                    {currentApplication.interview && (
                        <View className="mb-8">
                            <Text className="text-lg font-bold text-gray-900 dark:text-white mb-4">Interview Details</Text>
                            <View className="bg-green-50 dark:bg-green-900/30 p-5 rounded-2xl border border-green-100 dark:border-green-700/50">
                                <View className="flex-row items-center mb-3">
                                    <View className="w-8 h-8 bg-green-100 dark:bg-green-800/50 rounded-full items-center justify-center mr-3">
                                        <Icon name="calendar-outline" size={16} color="#10b981" />
                                    </View>
                                    <View>
                                        <Text className="text-xs text-gray-500 dark:text-gray-400">Date</Text>
                                        <Text className="text-gray-900 dark:text-white font-medium">
                                            {new Date(currentApplication.interview.date).toLocaleDateString()}
                                        </Text>
                                    </View>
                                </View>
                                
                                <View className="flex-row items-center mb-3">
                                    <View className="w-8 h-8 bg-green-100 dark:bg-green-800/50 rounded-full items-center justify-center mr-3">
                                        <Icon name="time-outline" size={16} color="#10b981" />
                                    </View>
                                    <View>
                                        <Text className="text-xs text-gray-500 dark:text-gray-400">Time</Text>
                                        <Text className="text-gray-900 dark:text-white font-medium">
                                            {currentApplication.interview.time}
                                        </Text>
                                    </View>
                                </View>

                                {currentApplication.interview.status && (
                                    <View className="flex-row items-center mb-3">
                                        <View className="w-8 h-8 bg-green-100 dark:bg-green-800/50 rounded-full items-center justify-center mr-3">
                                            <Icon name="information-circle-outline" size={16} color="#10b981" />
                                        </View>
                                        <View>
                                            <Text className="text-xs text-gray-500 dark:text-gray-400">Status</Text>
                                            <Text className="text-gray-900 dark:text-white font-medium capitalize">
                                                {currentApplication.interview.status.toLowerCase()}
                                            </Text>
                                        </View>
                                    </View>
                                )}

                                {currentApplication.interview.link && (
                                    <TouchableOpacity 
                                        onPress={() => handleOpenURL(currentApplication.interview.link)} 
                                        className="mt-2 bg-green-600 py-3 rounded-xl flex-row items-center justify-center shadow-sm"
                                    >
                                        <Icon name="videocam-outline" size={18} color="#ffffff" />
                                        <Text className="text-white font-bold ml-2">Join Meeting</Text>
                                    </TouchableOpacity>
                                )}
                            </View>
                        </View>
                    )}
                </View>
            </ScrollView>

            {/* Action Buttons */}
            {currentApplication.status === 'PENDING' && (
                <View className="flex-row p-4 bg-white dark:bg-gray-900 border-t border-gray-100 dark:border-gray-800 gap-4">
                    <TouchableOpacity 
                        className="flex-1 bg-red-50 dark:bg-red-900/20 py-3.5 rounded-xl flex-row items-center justify-center border border-red-100 dark:border-red-900/30"
                        onPress={() => handleUpdateStatus('REJECTED')}
                        disabled={isUpdating}
                    >
                        <Icon name="close-circle-outline" size={20} color="#ef4444" />
                        <Text className="text-red-500 dark:text-red-400 font-bold text-base ml-2">Reject</Text>
                    </TouchableOpacity>
                    
                    <TouchableOpacity 
                        className="flex-1 bg-blue-600 py-3.5 rounded-xl flex-row items-center justify-center shadow-sm"
                        onPress={() => handleUpdateStatus('ACCEPTED')}
                        disabled={isUpdating}
                    >
                        {isUpdating ? (
                            <ActivityIndicator color="#ffffff" />
                        ) : (
                            <>
                                <Icon name="checkmark-circle-outline" size={20} color="#ffffff" />
                                <Text className="text-white font-bold text-base ml-2">Accept</Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    );
};
