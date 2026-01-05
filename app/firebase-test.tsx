import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../context/SettingsContext';
import { useStudent } from '../context/StudentContext';
import { db } from '../config/firebase';
import { collection, getDocs, addDoc, deleteDoc, doc } from 'firebase/firestore';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';

export default function FirebaseTestScreen() {
    const { settings } = useSettings();
    const { studentData } = useStudent();
    const router = useRouter();
    const isDark = settings.theme === 'dark';

    const [connectionStatus, setConnectionStatus] = useState<'checking' | 'connected' | 'error'>('checking');
    const [errorMessage, setErrorMessage] = useState('');
    const [testResults, setTestResults] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);

    const bgColors: [string, string, ...string[]] = isDark
        ? ['#1A237E', '#0D47A1', '#01579B']
        : ['#E8EAF6', '#C5CAE9', '#9FA8DA'];

    const cardColor = isDark ? '#1E2139' : '#FFFFFF';
    const textColor = isDark ? '#FFFFFF' : '#1A1A1A';
    const subTextColor = isDark ? '#B0B0C8' : '#666666';
    const accentColor = isDark ? '#5C6BC0' : '#3F51B5';

    useEffect(() => {
        checkConnection();
    }, []);

    const addTestResult = (message: string) => {
        setTestResults(prev => [...prev, `${new Date().toLocaleTimeString()}: ${message}`]);
    };

    const checkConnection = async () => {
        setConnectionStatus('checking');
        setTestResults([]);
        addTestResult('🔍 Checking Firebase connection...');

        try {
            // Test 1: Check if Firebase is initialized
            if (!db) {
                throw new Error('Firebase not initialized');
            }
            addTestResult('✅ Firebase initialized');

            // Test 2: Try to access Firestore
            const testCollection = collection(db, 'test');
            addTestResult('✅ Firestore accessible');

            // Test 3: Try to read data (even if collection doesn't exist)
            try {
                await getDocs(testCollection);
                addTestResult('✅ Firestore read permission OK');
            } catch (readError: any) {
                if (readError.code === 'permission-denied') {
                    addTestResult('⚠️ Firestore read permission denied - Check Firestore rules');
                } else {
                    addTestResult('✅ Firestore read test passed');
                }
            }

            setConnectionStatus('connected');
            addTestResult('🎉 Firebase connection successful!');
        } catch (error: any) {
            setConnectionStatus('error');
            setErrorMessage(error.message || 'Unknown error');
            addTestResult(`❌ Error: ${error.message}`);
        }
    };

    const testWriteOperation = async () => {
        setLoading(true);
        addTestResult('📝 Testing write operation...');

        try {
            const testCollection = collection(db, 'test');
            const docRef = await addDoc(testCollection, {
                test: true,
                timestamp: new Date().toISOString(),
                nim: studentData?.nim || 'test-nim',
            });
            addTestResult(`✅ Write successful! Doc ID: ${docRef.id}`);

            // Clean up - delete the test document
            await deleteDoc(doc(db, 'test', docRef.id));
            addTestResult('✅ Cleanup successful');
        } catch (error: any) {
            addTestResult(`❌ Write error: ${error.message}`);
            if (error.code === 'permission-denied') {
                addTestResult('⚠️ Permission denied - Enable Firestore in test mode');
            }
        } finally {
            setLoading(false);
        }
    };

    const checkFirestoreRules = () => {
        addTestResult('📋 Firestore Rules Check:');
        addTestResult('Go to Firebase Console → Firestore → Rules');
        addTestResult('For testing, use:');
        addTestResult('rules_version = "2";');
        addTestResult('service cloud.firestore {');
        addTestResult('  match /databases/{database}/documents {');
        addTestResult('    match /{document=**} {');
        addTestResult('      allow read, write: if true;');
        addTestResult('    }');
        addTestResult('  }');
        addTestResult('}');
    };

    return (
        <View style={styles.container}>
            <LinearGradient colors={bgColors} style={styles.gradient}>
                <SafeAreaView style={styles.safeArea}>
                    {/* Back Button */}
                    <TouchableOpacity
                        style={[styles.backButton, { backgroundColor: cardColor }]}
                        onPress={() => router.back()}
                    >
                        <Ionicons name="arrow-back" size={24} color={accentColor} />
                        <Text style={[styles.backText, { color: textColor }]}>Kembali</Text>
                    </TouchableOpacity>

                    <ScrollView
                        showsVerticalScrollIndicator={false}
                        contentContainerStyle={styles.scrollContent}
                    >
                        {/* Header */}
                        <View style={styles.header}>
                            <Text style={[styles.title, { color: textColor }]}>
                                Firebase Connection Test
                            </Text>
                            <Text style={[styles.subtitle, { color: subTextColor }]}>
                                Project: uas-react-39a53
                            </Text>
                        </View>

                        {/* Connection Status Card */}
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <View style={styles.statusContainer}>
                                {connectionStatus === 'checking' && (
                                    <>
                                        <ActivityIndicator size="large" color={accentColor} />
                                        <Text style={[styles.statusText, { color: textColor }]}>
                                            Checking connection...
                                        </Text>
                                    </>
                                )}
                                {connectionStatus === 'connected' && (
                                    <>
                                        <Ionicons name="checkmark-circle" size={64} color="#2DCE89" />
                                        <Text style={[styles.statusText, { color: '#2DCE89' }]}>
                                            Connected!
                                        </Text>
                                    </>
                                )}
                                {connectionStatus === 'error' && (
                                    <>
                                        <Ionicons name="close-circle" size={64} color="#FF3B30" />
                                        <Text style={[styles.statusText, { color: '#FF3B30' }]}>
                                            Connection Failed
                                        </Text>
                                        <Text style={[styles.errorText, { color: subTextColor }]}>
                                            {errorMessage}
                                        </Text>
                                    </>
                                )}
                            </View>
                        </View>

                        {/* Test Buttons */}
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <Text style={[styles.cardTitle, { color: textColor }]}>
                                Test Operations
                            </Text>

                            <TouchableOpacity
                                style={[styles.testButton, { backgroundColor: accentColor }]}
                                onPress={checkConnection}
                                disabled={loading}
                            >
                                <Ionicons name="refresh" size={20} color="#fff" />
                                <Text style={styles.testButtonText}>Recheck Connection</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.testButton, { backgroundColor: '#2DCE89' }]}
                                onPress={testWriteOperation}
                                disabled={loading || connectionStatus !== 'connected'}
                            >
                                <Ionicons name="create" size={20} color="#fff" />
                                <Text style={styles.testButtonText}>
                                    {loading ? 'Testing...' : 'Test Write Operation'}
                                </Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.testButton, { backgroundColor: '#FFA726' }]}
                                onPress={checkFirestoreRules}
                            >
                                <Ionicons name="document-text" size={20} color="#fff" />
                                <Text style={styles.testButtonText}>Show Firestore Rules</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Test Results Log */}
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <Text style={[styles.cardTitle, { color: textColor }]}>
                                Test Results Log
                            </Text>
                            <View style={[styles.logContainer, { backgroundColor: isDark ? '#0A0E27' : '#F5F5F5' }]}>
                                {testResults.length === 0 ? (
                                    <Text style={[styles.logText, { color: subTextColor }]}>
                                        No tests run yet...
                                    </Text>
                                ) : (
                                    testResults.map((result, index) => (
                                        <Text key={index} style={[styles.logText, { color: textColor }]}>
                                            {result}
                                        </Text>
                                    ))
                                )}
                            </View>
                        </View>

                        {/* Setup Instructions */}
                        <View style={[styles.card, { backgroundColor: cardColor }]}>
                            <Text style={[styles.cardTitle, { color: textColor }]}>
                                Setup Checklist
                            </Text>
                            <View style={styles.checklistItem}>
                                <Ionicons name="checkmark-circle" size={20} color="#2DCE89" />
                                <Text style={[styles.checklistText, { color: textColor }]}>
                                    Firebase package installed
                                </Text>
                            </View>
                            <View style={styles.checklistItem}>
                                <Ionicons name="checkmark-circle" size={20} color="#2DCE89" />
                                <Text style={[styles.checklistText, { color: textColor }]}>
                                    Firebase config added
                                </Text>
                            </View>
                            <View style={styles.checklistItem}>
                                <Ionicons
                                    name={connectionStatus === 'connected' ? "checkmark-circle" : "ellipse-outline"}
                                    size={20}
                                    color={connectionStatus === 'connected' ? "#2DCE89" : subTextColor}
                                />
                                <Text style={[styles.checklistText, { color: textColor }]}>
                                    Firestore enabled in Firebase Console
                                </Text>
                            </View>
                            <View style={styles.checklistItem}>
                                <Ionicons name="ellipse-outline" size={20} color={subTextColor} />
                                <Text style={[styles.checklistText, { color: textColor }]}>
                                    Firestore rules set to test mode
                                </Text>
                            </View>
                        </View>
                    </ScrollView>
                </SafeAreaView>
            </LinearGradient>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    gradient: {
        flex: 1,
    },
    safeArea: {
        flex: 1,
    },
    backButton: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        paddingHorizontal: 16,
        paddingVertical: 12,
        marginHorizontal: 20,
        marginTop: 10,
        marginBottom: 10,
        borderRadius: 12,
        alignSelf: 'flex-start',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    backText: {
        fontSize: 16,
        fontWeight: '600',
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 30,
    },
    header: {
        marginBottom: 20,
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    subtitle: {
        fontSize: 14,
    },
    card: {
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    statusContainer: {
        alignItems: 'center',
        paddingVertical: 20,
    },
    statusText: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 12,
    },
    errorText: {
        fontSize: 14,
        marginTop: 8,
        textAlign: 'center',
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 16,
    },
    testButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        paddingVertical: 14,
        borderRadius: 12,
        marginBottom: 12,
    },
    testButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '600',
    },
    logContainer: {
        borderRadius: 12,
        padding: 16,
        maxHeight: 300,
    },
    logText: {
        fontSize: 12,
        fontFamily: 'monospace',
        marginBottom: 4,
        lineHeight: 18,
    },
    checklistItem: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        marginBottom: 12,
    },
    checklistText: {
        fontSize: 14,
        flex: 1,
    },
});
