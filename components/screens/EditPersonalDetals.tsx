import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, useColorScheme, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppSelector, useAppDispatch } from '../../redux/hooks';
import { createPersonalDetail, updatePersonalDetail } from '../../redux/slices/userSlice';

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

const EditPersonalDetals = ({ navigation }: any) => {
    const isDarkMode = useColorScheme() === 'dark';
    const { user } = useAppSelector((state) => state.user);
    const dispatch = useAppDispatch();
    const initialData = user?.personal || null;
    const isEdit = !!initialData;

    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState<any>({
        phone: initialData?.phone || '',
        address: initialData?.address || '',
        city: initialData?.city || '',
        state: initialData?.state || '',
        country: initialData?.country || '',
        zipcode: initialData?.zipCode || '',
        dob: initialData?.dob || '',
        gender: initialData?.gender || '',
        bio: initialData?.bio || '',
        website: initialData?.website || '',
    });

    const handleChange = (key: string, value: string) => {
        setFormData((prev: any) => ({ ...prev, [key]: value }));
    };

    const handleSave = async () => {
        if (!formData.phone || !formData.city || !formData.country) {
            Alert.alert("Error", "Please fill out required fields (Phone, City, Country)");
            return;
        }

        try {
            setLoading(true);
            let resultAction;
            if (isEdit && initialData?.id) {
                resultAction = await dispatch(updatePersonalDetail({ id: initialData.id, data: formData }));
            } else {
                resultAction = await dispatch(createPersonalDetail(formData));
            }

            if (updatePersonalDetail.fulfilled.match(resultAction) || createPersonalDetail.fulfilled.match(resultAction)) {
                Alert.alert("Success", "Personal details saved successfully");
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



    return (
        <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <View className="px-4 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
                    <Icon name="arrow-back" size={24} color={isDarkMode ? '#ffffff' : '#000000'} />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white">
                    {isEdit ? 'Edit Personal Info' : 'Add Personal Info'}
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
                <InputField isDarkMode={isDarkMode} label="Phone *" value={formData.phone} onChangeText={(t: string) => handleChange('phone', t)} keyboardType="phone-pad" placeholder="e.g. +1 234 567 8900" />
                <InputField isDarkMode={isDarkMode} label="Date of Birth" value={formData.dob} onChangeText={(t: string) => handleChange('dob', t)} placeholder="YYYY-MM-DD" />
                <InputField isDarkMode={isDarkMode} label="Gender" value={formData.gender} onChangeText={(t: string) => handleChange('gender', t)} placeholder="e.g. Male / Female / Other" />
                
                <Text className="text-lg font-bold text-gray-900 dark:text-white mt-4 mb-4">Location</Text>
                
                <InputField isDarkMode={isDarkMode} label="Address" value={formData.address} onChangeText={(t: string) => handleChange('address', t)} placeholder="Street address" />
                
                <View className="flex-row space-x-4">
                    <View className="flex-1">
                        <InputField isDarkMode={isDarkMode} label="City *" value={formData.city} onChangeText={(t: string) => handleChange('city', t)} placeholder="e.g. New York" />
                    </View>
                    <View className="flex-1">
                        <InputField isDarkMode={isDarkMode} label="State" value={formData.state} onChangeText={(t: string) => handleChange('state', t)} placeholder="e.g. NY" />
                    </View>
                </View>

                <View className="flex-row space-x-4">
                    <View className="flex-1">
                        <InputField isDarkMode={isDarkMode} label="Country *" value={formData.country} onChangeText={(t: string) => handleChange('country', t)} placeholder="e.g. USA" />
                    </View>
                    <View className="flex-1">
                        <InputField isDarkMode={isDarkMode} label="Zip Code" value={formData.zipcode} onChangeText={(t: string) => handleChange('zipcode', t)} placeholder="e.g. 10001" />
                    </View>
                </View>

                <Text className="text-lg font-bold text-gray-900 dark:text-white mt-4 mb-4">Additional Info</Text>

                <InputField isDarkMode={isDarkMode} label="Bio" value={formData.bio} onChangeText={(t: string) => handleChange('bio', t)} placeholder="Tell us about yourself..." multiline={true} />
                <InputField isDarkMode={isDarkMode} label="Website" value={formData.website} onChangeText={(t: string) => handleChange('website', t)} placeholder="https://..." keyboardType="url" />

            </ScrollView>
        </SafeAreaView>
    );
};

export default EditPersonalDetals;
