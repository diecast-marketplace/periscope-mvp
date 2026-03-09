
import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView } from 'react-native';
import { getAuth, reauthenticateWithCredential, EmailAuthProvider, updatePassword, deleteUser } from "firebase/auth";
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';

export default function SettingsScreen() {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const auth = getAuth();
    const user = auth.currentUser;

    const handleUpdatePassword = async () => {
        if (!currentPassword || !newPassword) {
            setError("Please fill in all fields.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const credential = EmailAuthProvider.credential(user.email, currentPassword);
            await reauthenticateWithCredential(user, credential);
            await updatePassword(user, newPassword);
            Alert.alert("Success", "Your password has been updated.");
            setCurrentPassword('');
            setNewPassword('');
        } catch (error) {
            setError("Failed to update password. Please check your current password.");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteAccount = async () => {
        Alert.alert(
            "Delete Account",
            "Are you sure you want to delete your account? This action is irreversible.",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        setLoading(true);
                        try {
                            await deleteUser(user);
                            Alert.alert("Account Deleted", "Your account has been successfully deleted.");
                        } catch (error) {
                            setError("Failed to delete account. Please try again later.");
                        }
                        setLoading(false);
                    },
                },
            ]
        );
    };

    return (
        <LinearGradient colors={['#1c1c1e', '#000000']} style={styles.container}>
            <SafeAreaView style={styles.safeArea}>
                <Text style={styles.title}>Settings</Text>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Change Password</Text>
                    <View style={styles.inputContainer}>
                        <MaterialIcons name="lock-outline" size={24} color="#8e8e93" style={styles.icon} />
                        <TextInput
                            style={styles.input}
                            placeholder="Current Password"
                            placeholderTextColor="#8e8e93"
                            value={currentPassword}
                            onChangeText={setCurrentPassword}
                            secureTextEntry
                        />
                    </View>
                    <View style={styles.inputContainer}>
                        <MaterialIcons name="lock" size={24} color="#8e8e93" style={styles.icon} />
                        <TextInput
                            style={styles.input}
                            placeholder="New Password"
                            placeholderTextColor="#8e8e93"
                            value={newPassword}
                            onChangeText={setNewPassword}
                            secureTextEntry
                        />
                    </View>
                    <TouchableOpacity style={styles.button} onPress={handleUpdatePassword} disabled={loading}>
                        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Update Password</Text>}
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Danger Zone</Text>
                    <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteAccount} disabled={loading}>
                         <Text style={styles.buttonText}>Delete Account</Text>
                    </TouchableOpacity>
                </View>

                {error && <Text style={styles.errorText}>{error}</Text>}
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
        padding: 20,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 40,
    },
    section: {
        marginBottom: 40,
    },
    sectionTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: 'white',
        marginBottom: 20,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#2c2c2e',
        borderRadius: 12,
        marginBottom: 15,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: '#3a3a3c',
    },
    icon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        height: 55,
        color: 'white',
        fontSize: 16,
    },
    button: {
        width: '100%',
        height: 55,
        backgroundColor: '#007aff',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        shadowColor: '#007aff',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
    },
    deleteButton: {
        width: '100%',
        height: 55,
        backgroundColor: '#ff3b30',
        borderRadius: 12,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 10,
        shadowColor: '#ff3b30',
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
    },
    buttonText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    errorText: {
        color: '#ff3b30',
        marginTop: 20,
        fontSize: 14,
        textAlign: 'center',
    },
});
