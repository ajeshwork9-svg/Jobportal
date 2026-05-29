import { ScrollView, TextInput, View, Text, Alert, TouchableOpacity } from "react-native";
import { useState } from "react";
import { useRoute, useNavigation } from "@react-navigation/native";
import { useAppDispatch, useAppSelector } from "../../redux/hooks";
import { createEmployerJob } from "../../redux/slices/employerJobSlice";

function EmployerJobCreate() {
    const route = useRoute();
    const navigation = useNavigation();
    const dispatch = useAppDispatch();
    const { loading } = useAppSelector((state) => state.employerJob);
    const { compId } = route.params as { compId: string };
    
    const [job, setjob] = useState({
        title: "",
        description: "",
        location: "",
        salary: "",
        vacancy: "",
        companyId: compId,
        tags: "",
    })

    const handleChange = (field: string, value: string) => {
        setjob((prevJob) => {
            return {
                ...prevJob,
                [field]: value
            }
        })
    }

    const handlePost = async () => {
        if (!job.title || !job.description || !job.location) {
            Alert.alert("Error", "Please fill required fields (title, description, location)");
            return;
        }

        const payload = {
            ...job,
            salary: Number(job.salary) || null,
            vacancy: Number(job.vacancy) || 1,
            tags: job.tags ? job.tags.split(',').map(tag => tag.trim()).filter(Boolean) : []
        };

        try {
            await dispatch(createEmployerJob(payload)).unwrap();
            Alert.alert("Success", "Job posted successfully!");
            navigation.goBack();
        } catch (err: any) {
            Alert.alert("Error", err || "Failed to post job");
        }
    }

    return (
        <ScrollView className="flex-1 bg-white dark:bg-gray-900 p-4">
            <Text className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Create New Job</Text>
            
            <View className="mb-4">
                <Text className="text-gray-700 dark:text-gray-300 font-semibold mb-1">Job Title *</Text>
                <TextInput 
                    className="border border-gray-300 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800"
                    value={job.title} 
                    onChangeText={(e) => handleChange("title", e)} 
                    placeholder="e.g. Software Engineer"
                    placeholderTextColor="#9ca3af"
                />
            </View>

            <View className="mb-4">
                <Text className="text-gray-700 dark:text-gray-300 font-semibold mb-1">Description *</Text>
                <TextInput 
                    className="border border-gray-300 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800"
                    value={job.description} 
                    onChangeText={(e) => handleChange("description", e)} 
                    multiline
                    numberOfLines={4}
                    textAlignVertical="top"
                    placeholder="Job details..."
                    placeholderTextColor="#9ca3af"
                />
            </View>

            <View className="mb-4">
                <Text className="text-gray-700 dark:text-gray-300 font-semibold mb-1">Location *</Text>
                <TextInput 
                    className="border border-gray-300 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800"
                    value={job.location} 
                    onChangeText={(e) => handleChange("location", e)} 
                    placeholder="e.g. New York, NY"
                    placeholderTextColor="#9ca3af"
                />
            </View>

            <View className="mb-4">
                <Text className="text-gray-700 dark:text-gray-300 font-semibold mb-1">Salary</Text>
                <TextInput 
                    className="border border-gray-300 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800"
                    value={job.salary} 
                    onChangeText={(e) => handleChange("salary", e)} 
                    keyboardType="numeric"
                    placeholder="e.g. 100000"
                    placeholderTextColor="#9ca3af"
                />
            </View>

            <View className="mb-4">
                <Text className="text-gray-700 dark:text-gray-300 font-semibold mb-1">Vacancy</Text>
                <TextInput 
                    className="border border-gray-300 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800"
                    value={job.vacancy} 
                    onChangeText={(e) => handleChange("vacancy", e)} 
                    keyboardType="numeric"
                    placeholder="Number of openings"
                    placeholderTextColor="#9ca3af"
                />
            </View>

            <View className="mb-6">
                <Text className="text-gray-700 dark:text-gray-300 font-semibold mb-1">Tags (comma separated)</Text>
                <TextInput 
                    className="border border-gray-300 dark:border-gray-700 rounded-lg p-3 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-800"
                    value={job.tags} 
                    onChangeText={(e) => handleChange("tags", e)} 
                    placeholder="e.g. React, Node.js, TypeScript"
                    placeholderTextColor="#9ca3af"
                />
            </View>

            <TouchableOpacity 
                className={`p-4 rounded-xl items-center justify-center mb-10 ${loading ? 'bg-blue-300' : 'bg-blue-600'}`}
                onPress={handlePost}
                disabled={loading}
            >
                <Text className="text-white font-bold text-lg">{loading ? 'Posting...' : 'Create Job'}</Text>
            </TouchableOpacity>
        </ScrollView>
    )
}

export default EmployerJobCreate;