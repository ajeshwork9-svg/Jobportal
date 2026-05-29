import { useCallback, useState } from "react";
import { useAppSelector } from "../../redux/hooks"
import { View, Text, SafeAreaView, useColorScheme, FlatList, TouchableOpacity } from "react-native";
import { useNavigation } from "@react-navigation/native";
import Icon from 'react-native-vector-icons/Ionicons';
function CompanyTab() {
    const { user, error } = useAppSelector((state) => state.user);
    // console.log("I am user", user);
    const comp = user?.companies;
    const navigation = useNavigation() as any;
    const isDarkMode = useColorScheme() === 'dark';

    const HandleCompany = useCallback((compId: string) => {
        navigation.navigate('EmployPostJob', { compId: compId });
    }, [navigation]);

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: isDarkMode ? '#111827' : '#ffffff' }}>
            <View className="px-6 pt-6 pb-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm z-10">
                <Text className="text-3xl font-bold text-gray-900 dark:text-white">Company</Text>
            </View>

            {comp && comp.length > 0 ? (
                <View>
                    <FlatList
                        data={comp}
                        keyExtractor={(item) => item.id.toString()}
                        renderItem={({ item }) => (
                            <TouchableOpacity
                                onPress={() => HandleCompany(item.id)}
                                style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e5e5' }}
                            >
                                <Text style={{ fontSize: 18, fontWeight: 'bold', color: isDarkMode ? 'white' : 'black' }}>
                                    {item.name}
                                </Text>
                                <Text style={{ color: isDarkMode ? '#9ca3af' : '#4b5563', marginTop: 4 }}>
                                    {item.description}
                                </Text>
                                <Text style={{ color: isDarkMode ? '#9ca3af' : '#4b5563', marginTop: 2 }}>
                                    {item.website}
                                </Text>
                            </TouchableOpacity>
                        )}
                        contentContainerStyle={{ padding: 16 }}
                        showsVerticalScrollIndicator={false}
                    />
                    <TouchableOpacity
                        onPress={() => navigation.navigate("AddCompany")}
                        style={{ marginTop: 16, padding: 12, backgroundColor: '#4F46E5', borderRadius: 8 }}
                        className="my-4 mx-2 p-3 bg-blue-600 border border-blue-600 rounded-lg  text-white font-semibold text-lg"
                    >
                        <Text className="text-center">Add Company  <Icon name="add" size={14} color={isDarkMode ? '#000000' : '#ffffff'} /></Text>
                    </TouchableOpacity>
                </View>

            ) : (
                <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                    <Text style={{ color: isDarkMode ? '#9ca3af' : '#6b7280', fontSize: 16 }}>
                        No Company Added
                    </Text>
                    <TouchableOpacity
                        onPress={() => navigation.navigate("AddCompany")}
                        style={{ marginTop: 16, padding: 12, backgroundColor: '#4F46E5', borderRadius: 8 }}
                    >
                        <Text style={{ color: 'white', fontWeight: 'bold', fontSize: 16 }}>Add Company</Text>
                    </TouchableOpacity>
                </View>
            )}
        </SafeAreaView>
    )
}

export default CompanyTab