import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, ScrollView, useColorScheme, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { CreateCompany } from "../../redux/slices/userSlice";
import { useAppSelector, useAppDispatch } from "../../redux/hooks";

export interface CompanyForm {
    name: string, description: string, logoUrl: string, website: string
}

const InputField = ({ label, value, onChangeText, placeholder, multiline = false, isDarkMode }: any) => (
    <View className="mb-4">
        <Text className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 ml-1">{label}</Text>
        <TextInput
            value={value}
            onChangeText={onChangeText}
            placeholder={placeholder}
            placeholderTextColor={isDarkMode ? '#6b7280' : '#9ca3af'}
            multiline={multiline}
            className={`bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3 text-gray-900 dark:text-white ${multiline ? 'h-24 text-top' : ''}`}
            style={multiline ? { textAlignVertical: 'top' } : {}}
        />
    </View>
);

export default function AddCompany({ navigation }: any) {
    const isDarkMode = useColorScheme() === 'dark';
    const dispatch = useAppDispatch();
    const { loading } = useAppSelector((state) => state.user);

    const [form, setForm] = useState<CompanyForm>({
        name: "",
        description: "",
        logoUrl: "",
        website: ""
    })

    const handleChange = (name: keyof CompanyForm, value: string) => {
        setForm(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmit = async () => {
        if (!form.name || !form.description) {
            Alert.alert("Error", "Please fill out required fields (Name, Description)");
            return;
        }

        try {
            const resultAction = await dispatch(CreateCompany({ data: form }));
            if (CreateCompany.fulfilled.match(resultAction)) {
                Alert.alert("Success", "Company added successfully");
                navigation.goBack();
            } else {
                Alert.alert("Error", (resultAction.payload as string) || "Failed to add company");
            }
        } catch (error) {
            console.error("Save error:", error);
            Alert.alert("Error", "An unexpected error occurred");
        }
    }

    return (
        <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-900">
            {/* Header */}
            <View className="px-4 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex-row items-center justify-between">
                <TouchableOpacity onPress={() => navigation.goBack()} className="p-2">
                    <Icon name="arrow-back" size={24} color={isDarkMode ? '#ffffff' : '#000000'} />
                </TouchableOpacity>
                <Text className="text-xl font-bold text-gray-900 dark:text-white">
                    Add Company
                </Text>
                <TouchableOpacity onPress={handleSubmit} disabled={loading} className="p-2 px-4 bg-blue-500 rounded-full">
                    {loading ? (
                        <ActivityIndicator size="small" color="#ffffff" />
                    ) : (
                        <Text className="text-white font-medium">Save</Text>
                    )}
                </TouchableOpacity>
            </View>

            <ScrollView className="flex-1 px-6 pt-6" showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                <InputField isDarkMode={isDarkMode} label="Company Name *" value={form.name} onChangeText={(val: string) => handleChange("name", val)} placeholder="e.g. Acme Corp" />
                <InputField isDarkMode={isDarkMode} label="Description *" value={form.description} onChangeText={(val: string) => handleChange("description", val)} placeholder="Tell us about the company..." multiline={true} />
                <InputField isDarkMode={isDarkMode} label="Logo URL" value={form.logoUrl} onChangeText={(val: string) => handleChange("logoUrl", val)} placeholder="https://..." />
                <InputField isDarkMode={isDarkMode} label="Website" value={form.website} onChangeText={(val: string) => handleChange("website", val)} placeholder="https://..." />
            </ScrollView>
        </SafeAreaView>
    )
}