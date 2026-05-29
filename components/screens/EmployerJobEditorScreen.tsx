import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    ScrollView,
    useColorScheme,
    ActivityIndicator,
    Alert,
    Switch,
    KeyboardAvoidingView,
    Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppSelector, useAppDispatch } from '../../redux/hooks';
import { updateEmployerJob } from '../../redux/slices/employerJobSlice';

const EmployerJobEditorScreen = ({ route, navigation }: { route: any; navigation: any }) => {
    const { jobId } = route.params;
    const isDark = useColorScheme() === 'dark';
    const dispatch = useAppDispatch();

    // Get job from the Redux store
    const job = useAppSelector((state) =>
        state.employerJob.jobs.find((j) => j.id === jobId)
    );
    const { updateLoading, error } = useAppSelector((state) => state.employerJob);

    // Form state – pre-filled from store
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [salary, setSalary] = useState('');
    const [vacancy, setVacancy] = useState('');
    const [available, setAvailable] = useState(true);

    // Populate fields when job loads from store
    useEffect(() => {
        if (job) {
            setTitle(job.title || '');
            setDescription(job.description || '');
            setLocation(job.location || '');
            setSalary(job.salary != null ? String(job.salary) : '');
            setVacancy(job.vacancy != null ? String(job.vacancy) : '');
            setAvailable(job.available !== false);
        }
    }, [job]);

    const handleSave = async () => {
        if (!title.trim()) {
            Alert.alert('Validation', 'Job title is required.');
            return;
        }
        if (!description.trim()) {
            Alert.alert('Validation', 'Description is required.');
            return;
        }

        try {
            const result = await dispatch(
                updateEmployerJob({
                    id: jobId,
                    title: title.trim(),
                    description: description.trim(),
                    location: location.trim(),
                    salary: salary ? Number(salary) : null,
                    vacancy: Number(vacancy) || 0,
                    available,
                })
            ).unwrap();

            Alert.alert('Success', 'Job updated successfully.', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (err: any) {
            Alert.alert('Error', err || 'Failed to update job.');
        }
    };

    // If job not found in store
    if (!job) {
        return (
            <SafeAreaView className="flex-1 bg-white dark:bg-gray-900 items-center justify-center">
                <Icon name="alert-circle-outline" size={48} color="#ef4444" />
                <Text className="text-lg font-semibold text-gray-900 dark:text-white mt-4">Job not found</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} className="mt-4 px-5 py-2.5 bg-blue-500 rounded-xl">
                    <Text className="text-white font-semibold">Go Back</Text>
                </TouchableOpacity>
            </SafeAreaView>
        );
    }

    // ── Styling helpers ──
    const inputClass = `px-4 py-3.5 rounded-xl text-base font-medium ${isDark
        ? 'bg-gray-800 text-white border-gray-700'
        : 'bg-gray-50 text-gray-900 border-gray-200'
        } border`;
    const labelClass = `text-sm font-semibold mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`;

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-900" edges={['top']}>
            {/* ── Header ── */}
            <View className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Icon name="arrow-back" size={24} color={isDark ? '#fff' : '#000'} />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1" numberOfLines={1}>
                    Edit Job
                </Text>
                <TouchableOpacity
                    onPress={handleSave}
                    disabled={updateLoading}
                    className="ml-2 px-4 py-2 rounded-full bg-blue-500 flex-row items-center"
                    activeOpacity={0.7}
                >
                    {updateLoading ? (
                        <ActivityIndicator size={16} color="#fff" />
                    ) : (
                        <>
                            <Icon name="checkmark-outline" size={16} color="#fff" />
                            <Text className="text-white font-semibold text-sm ml-1">Save</Text>
                        </>
                    )}
                </TouchableOpacity>
            </View>

            {/* ── Form ── */}
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                className="flex-1"
            >
                <ScrollView
                    className="flex-1 px-5 pt-5"
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: 40 }}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* Title */}
                    <View className="mb-5">
                        <Text className={labelClass}>Job Title *</Text>
                        <TextInput
                            value={title}
                            onChangeText={setTitle}
                            placeholder="e.g. Senior React Developer"
                            placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                            className={inputClass}
                        />
                    </View>

                    {/* Location */}
                    <View className="mb-5">
                        <Text className={labelClass}>Location</Text>
                        <TextInput
                            value={location}
                            onChangeText={setLocation}
                            placeholder="e.g. Bangalore, Remote"
                            placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                            className={inputClass}
                        />
                    </View>

                    {/* Salary & Vacancy – side by side */}
                    <View className="flex-row gap-3 mb-5">
                        <View className="flex-1">
                            <Text className={labelClass}>Salary (₹)</Text>
                            <TextInput
                                value={salary}
                                onChangeText={setSalary}
                                placeholder="e.g. 50000"
                                placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                                keyboardType="numeric"
                                className={inputClass}
                            />
                        </View>
                        <View className="flex-1">
                            <Text className={labelClass}>Vacancies</Text>
                            <TextInput
                                value={vacancy}
                                onChangeText={setVacancy}
                                placeholder="e.g. 3"
                                placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                                keyboardType="numeric"
                                className={inputClass}
                            />
                        </View>
                    </View>

                    {/* Description */}
                    <View className="mb-5">
                        <Text className={labelClass}>Description *</Text>
                        <TextInput
                            value={description}
                            onChangeText={setDescription}
                            placeholder="Describe the role, responsibilities, and requirements..."
                            placeholderTextColor={isDark ? '#6b7280' : '#9ca3af'}
                            multiline
                            numberOfLines={6}
                            textAlignVertical="top"
                            className={`${inputClass} min-h-[140px]`}
                        />
                    </View>

                    {/* Available Toggle */}
                    <View className={`flex-row items-center justify-between p-4 rounded-xl border mb-5 ${isDark ? 'bg-gray-800 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                        <View className="flex-1 mr-3">
                            <Text className={`text-base font-semibold ${isDark ? 'text-white' : 'text-gray-900'}`}>
                                Active Listing
                            </Text>
                            <Text className={`text-sm mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                                Job will be visible to applicants
                            </Text>
                        </View>
                        <Switch
                            value={available}
                            onValueChange={setAvailable}
                            trackColor={{ false: '#9ca3af', true: '#93c5fd' }}
                            thumbColor={available ? '#3b82f6' : '#f4f3f4'}
                        />
                    </View>

                    {/* Error display */}
                    {error && (
                        <View className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-4 rounded-xl mb-5">
                            <Text className="text-red-600 dark:text-red-400 text-sm font-medium">{error}</Text>
                        </View>
                    )}
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
};

export default EmployerJobEditorScreen;
