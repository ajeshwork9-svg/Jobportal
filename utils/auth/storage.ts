import * as keychain from "react-native-keychain";

export const saveToken = async (token: string) => {
    await keychain.setGenericPassword("token", token)
}

export const getToken = async () => {
    const credentials = await keychain.getGenericPassword();
    return credentials ? credentials.password : null;
}

export const removeToken = async () => {
    await keychain.resetGenericPassword();
}
