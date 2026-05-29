import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import Icon from 'react-native-vector-icons/Ionicons';
import api from '../../utils/axios/axios';
import { pick, types, isErrorWithCode, errorCodes, DocumentPickerResponse } from '@react-native-documents/picker';
import { getToken } from '../../utils/auth/storage';

export const ApplyScreen = ({ route, navigation }: { route: any, navigation: any }) => {
    const { jobId, jobTitle } = route.params;
    const isDarkMode = useColorScheme() === 'dark';
    
    const [loading, setLoading] = useState(false);
    const [resume, setResume] = useState<DocumentPickerResponse | null>(null);
    const [experience, setExperience] = useState('');
    const [expectedSalary, setExpectedSalary] = useState('');
    const [noticePeriod, setNoticePeriod] = useState('');
    const [availableDate, setAvailableDate] = useState('');

    const handlePickResume = async () => {
        try {
            const [res] = await pick({
                type: [types.pdf, types.doc, types.docx],
            });
            setResume(res);
        } catch (err) {
            if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
                // User cancelled
            } else {
                Alert.alert('Error', 'Failed to pick document');
            }
        }
    };

    const handleApply = async () => {
        if (!resume) {
            Alert.alert('Error', 'Please select a resume to upload.');
            return;
        }

        try {
            setLoading(true);
            
            const formData = new FormData();
            formData.append('jobId', jobId);
            formData.append('jobTitle', jobTitle);
            
            if (experience) formData.append('experience', experience);
            if (expectedSalary) formData.append('expectedSalary', expectedSalary);
            if (noticePeriod) formData.append('noticePeriod', noticePeriod);
            if (availableDate) formData.append('availableDate', availableDate);
            
            formData.append('resume', {
                uri: resume.uri,
                type: resume.type || 'application/pdf',
                name: resume.name || `resume_${Date.now()}.pdf`,
            } as any);

            const token = await getToken();
            const response = await fetch('https://jobportall-xi.vercel.app/api/application', {
                method: 'POST',
                headers: {
                    'Authorization': `${token}`,
                    // Do not set Content-Type, fetch will automatically set it with the boundary
                },
                body: formData,
            });

            let responseData;
            try {
                responseData = await response.json();
            } catch (e) {
                throw new Error("Invalid server response");
            }

            if (response.ok && responseData?.success) {
                Alert.alert('Success', 'Application submitted successfully!', [
                    { text: 'OK', onPress: () => navigation.goBack() }
                ]);
            } else {
                Alert.alert('Error', responseData?.error || responseData?.message || 'Failed to submit application');
            }
        } catch (err: any) {
            console.error('Apply Error:', err);
            Alert.alert('Error', err?.message || err?.response?.data?.error || 'An error occurred while applying.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
            {/* Header */}
            <View className="flex-row items-center px-4 py-4 border-b border-gray-100 dark:border-gray-800">
                <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
                    <Icon name="arrow-back" size={24} color={isDarkMode ? '#fff' : '#000'} />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white flex-1" numberOfLines={1}>
                    Apply: {jobTitle}
                </Text>
            </View>

            <ScrollView className="flex-1 px-5 pt-6 pb-20">
                
                {/* Resume Picker */}
                <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Resume (Required) *</Text>
                <TouchableOpacity 
                    onPress={handlePickResume}
                    className="flex-row items-center justify-between border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-4 py-4 rounded-xl mb-6"
                >
                    <View className="flex-row items-center flex-1">
                        <Icon name="document-text" size={24} color={resume ? '#3b82f6' : '#9ca3af'} />
                        <Text className={`ml-3 flex-1 ${resume ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-gray-500 dark:text-gray-400'}`} numberOfLines={1}>
                            {resume ? resume.name : 'Upload Resume (PDF, DOC)'}
                        </Text>
                    </View>
                    <Icon name="cloud-upload-outline" size={20} color="#6b7280" />
                </TouchableOpacity>

                {/* Experience */}
                <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Experience (Years)</Text>
                <TextInput
                    value={experience}
                    onChangeText={setExperience}
                    keyboardType="numeric"
                    placeholder="e.g. 3"
                    placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white mb-6"
                />

                {/* Expected Salary */}
                <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Expected Salary</Text>
                <TextInput
                    value={expectedSalary}
                    onChangeText={setExpectedSalary}
                    keyboardType="numeric"
                    placeholder="e.g. 50000"
                    placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white mb-6"
                />

                {/* Notice Period */}
                <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Notice Period (Days)</Text>
                <TextInput
                    value={noticePeriod}
                    onChangeText={setNoticePeriod}
                    keyboardType="numeric"
                    placeholder="e.g. 30"
                    placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white mb-6"
                />

                {/* Available Date */}
                <Text className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Available Date</Text>
                <TextInput
                    value={availableDate}
                    onChangeText={setAvailableDate}
                    placeholder="YYYY-MM-DD"
                    placeholderTextColor={isDarkMode ? "#9ca3af" : "#6b7280"}
                    className="w-full px-4 py-3 rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white mb-8"
                />
            </ScrollView>

            {/* Bottom Apply Bar */}
            <View className="px-5 py-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 absolute bottom-0 left-0 right-0">
                <TouchableOpacity 
                    onPress={handleApply}
                    disabled={loading}
                    className={`py-4 rounded-xl items-center shadow-sm ${loading ? 'bg-blue-400 dark:bg-blue-800' : 'bg-blue-600 dark:bg-blue-500'}`}
                >
                    {loading ? (
                        <View className="flex-row items-center">
                            <ActivityIndicator color="#fff" size="small" />
                            <Text className="text-white font-bold text-lg ml-2">Submitting...</Text>
                        </View>
                    ) : (
                        <Text className="text-white font-bold text-lg">Submit Application</Text>
                    )}
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};
