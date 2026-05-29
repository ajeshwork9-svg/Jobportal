import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, useColorScheme, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppSelector, useAppDispatch } from '../../redux/hooks';
import { createProfessionalDetail, updateProfessionalDetail } from '../../redux/slices/userSlice';
import { pick, types, isErrorWithCode, errorCodes } from '@react-native-documents/picker';

const InputField = ({ label, value, onChangeText, keyboardType = 'default', placeholder, multiline = false, isDarkMode }: any) => (
    <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ml-1">{label}</Text>
        <TextInput
            value={value}
            onChangeText={onChangeText}
            keyboardType={keyboardType}
            placeholder={placeholder}
            placeholderTextColor={isDarkMode ? '#6b7280' : '#9ca3af'}
            multiline={multiline}
            className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white ${multiline ? 'h-24 text-top' : ''}`}
            style={multiline ? { textAlignVertical: 'top' } : {}}
        />
    </View>
);

export const EditProfessionalScreen = ({ navigation, route }: any) => {
    const isDarkMode = useColorScheme() === 'dark';
    const { user } = useAppSelector((state) => state.user);
    const dispatch = useAppDispatch();
    const initialData = route.params?.profesionalData || null;
    const isEdit = !!initialData;

    const [loading, setLoading] = useState(false);
    const [resumeFile, setResumeFile] = useState<any>(null);
    const [formData, setFormData] = useState({
        title: initialData?.title || '',
        companyName: initialData?.companyName || '',
        experience: initialData?.experience?.toString() || '',
        skills: initialData?.skills || [],
        education: initialData?.education || '',
        certifications: initialData?.certifications || '',
        currentSalary: initialData?.currentSalary?.toString() || '',
        expectedSalary: initialData?.expectedSalary?.toString() || '',
        noticePeriod: initialData?.noticePeriod?.toString() || '',
        resume: initialData?.resume || '',
        linkedin: initialData?.linkedin || '',
        github: initialData?.github || '',
        portfolio: initialData?.portfolio || '',
    });

    const handleChange = (key: string, value: string) => {
        setFormData(prev => ({ ...prev, [key]: value }));
    };

    const handleSave = async () => {
        if (!formData.title || !formData.experience) {
            Alert.alert("Error", "Please fill out required fields (Title, Experience)");
            return;
        }

        try {
            setLoading(true);

            // Build payload as plain JSON — the controller uses request.json()
            // Send numeric fields as strings since the controller does parseInt() itself
            const jsonPayload = {
                title: formData.title,
                companyName: formData.companyName,
                experience: formData.experience,
                skills: typeof formData.skills === 'string'
                    ? formData.skills.split(',').map((s: string) => s.trim()).filter(Boolean)
                    : formData.skills,
                education: formData.education,
                certifications: formData.certifications,
                currentSalary: formData.currentSalary,
                expectedSalary: formData.expectedSalary,
                noticePeriod: formData.noticePeriod,
                resume: resumeFile ? resumeFile.uri : formData.resume,
                linkedin: formData.linkedin,
                github: formData.github,
                portfolio: formData.portfolio,
            };

            let resultAction;
            if (isEdit && initialData?.id) {
                resultAction = await dispatch(updateProfessionalDetail({ id: initialData.id, data: jsonPayload }));
                console.log("updateProfessionalDetail", resultAction);
            } else {
                resultAction = await dispatch(createProfessionalDetail(jsonPayload));
                console.log("createProfessionalDetail", resultAction);
            }

            if (updateProfessionalDetail.fulfilled.match(resultAction) || createProfessionalDetail.fulfilled.match(resultAction)) {
                Alert.alert("Success", "Professional details saved successfully");
                navigation.goBack();
            } else {
                if (resultAction?.payload) {
                    Alert.alert("Error", resultAction.payload as string);
                } else {
                    Alert.alert("Error", "Failed to save details");
                }
            }
        } catch (error: any) {
            console.error("Save error:", error);
            Alert.alert("Error", "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    const pickDocument = async () => {
        try {
            const result = await pick({
                type: [types.pdf],
                allowMultiSelection: false,
            });
            if (result && result.length > 0) {
                setResumeFile(result[0]);
            }
        } catch (err) {
            if (isErrorWithCode(err) && err.code === errorCodes.OPERATION_CANCELED) {
                // User cancelled the picker
            } else {
                console.error(err);
                Alert.alert("Error", "Failed to pick document");
            }
        }
    };

    return (
        <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <View className="px-4 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
                    <Icon name="arrow-back" size={24} color={isDarkMode ? '#ffffff' : '#000000'} />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white">
                    {isEdit ? 'Edit Professional Info' : 'Add Professional Info'}
                </Text>
                <TouchableOpacity onPress={handleSave} disabled={loading} className="p-2 px-4 bg-blue-500 rounded-full">
                    {loading ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                        <Text className="text-white font-medium">Save</Text>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                <InputField isDarkMode={isDarkMode} label="Job Title *" value={formData.title} onChangeText={(t: string) => handleChange('title', t)} placeholder="e.g. Software Engineer" />
                <InputField isDarkMode={isDarkMode} label="Company Name" value={formData.companyName} onChangeText={(t: string) => handleChange('companyName', t)} placeholder="e.g. Tech Corp" />

                <View className="flex-row space-x-4">
                    <View className="flex-1">
                        <InputField isDarkMode={isDarkMode} label="Experience (Years) *" value={formData.experience} onChangeText={(t: string) => handleChange('experience', t)} keyboardType="numeric" placeholder="e.g. 3" />
                    </View>
                    <View className="flex-1">
                        <InputField isDarkMode={isDarkMode} label="Notice Period (Days)" value={formData.noticePeriod} onChangeText={(t: string) => handleChange('noticePeriod', t)} keyboardType="numeric" placeholder="e.g. 30" />
                    </View>
                </View>

                <InputField isDarkMode={isDarkMode} label="Skills" value={formData.skills} onChangeText={(t: string) => handleChange('skills', t)} placeholder="e.g. React, Node.js, TypeScript" multiline={true} />
                <InputField isDarkMode={isDarkMode} label="Education" value={formData.education} onChangeText={(t: string) => handleChange('education', t)} placeholder="e.g. B.S. Computer Science" />
                <InputField isDarkMode={isDarkMode} label="Certifications" value={formData.certifications} onChangeText={(t: string) => handleChange('certifications', t)} placeholder="e.g. AWS Certified Developer" />

                <View className="flex-row space-x-4">
                    <View className="flex-1">
                        <InputField isDarkMode={isDarkMode} label="Current Salary" value={formData.currentSalary} onChangeText={(t: string) => handleChange('currentSalary', t)} keyboardType="numeric" placeholder="e.g. 60000" />
                    </View>
                    <View className="flex-1">
                        <InputField isDarkMode={isDarkMode} label="Expected Salary" value={formData.expectedSalary} onChangeText={(t: string) => handleChange('expectedSalary', t)} keyboardType="numeric" placeholder="e.g. 80000" />
                    </View>
                </View>

                <Text className="text-lg font-bold text-gray-900 dark:text-white mt-4 mb-4">Links & Portfolio</Text>

                <View className="mb-4">
                    <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ml-1">Resume (PDF)</Text>
                    <TouchableOpacity
                        onPress={pickDocument}
                        className="flex-row items-center bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3"
                    >
                        <Icon name="document-text" size={20} color={isDarkMode ? '#9ca3af' : '#6b7280'} />
                        <Text className={`ml-2 flex-1 ${resumeFile ? 'text-gray-900 dark:text-white' : 'text-gray-400 dark:text-gray-500'}`}>
                            {resumeFile ? resumeFile.name : (formData.resume && formData.resume.startsWith('http') ? 'Update current resume' : 'Select a PDF file')}
                        </Text>
                    </TouchableOpacity>
                </View>

                <InputField isDarkMode={isDarkMode} label="LinkedIn URL" value={formData.linkedin} onChangeText={(t: string) => handleChange('linkedin', t)} placeholder="https://linkedin.com/in/..." />
                <InputField isDarkMode={isDarkMode} label="GitHub URL" value={formData.github} onChangeText={(t: string) => handleChange('github', t)} placeholder="https://github.com/..." />
                <InputField isDarkMode={isDarkMode} label="Portfolio URL" value={formData.portfolio} onChangeText={(t: string) => handleChange('portfolio', t)} placeholder="https://..." />

            </ScrollView>
        </SafeAreaView>
    );
};
