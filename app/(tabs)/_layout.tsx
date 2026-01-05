import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSettings } from '../../context/SettingsContext';

export default function TabLayout() {
    const { settings } = useSettings();
    const isDark = settings.theme === 'dark';

    const activeColor = isDark ? '#5C6BC0' : '#3F51B5';
    const inactiveColor = isDark ? '#8E8E93' : '#999999';
    const bgColor = isDark ? '#1A1A1A' : '#FFFFFF';

    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                tabBarActiveTintColor: activeColor,
                tabBarInactiveTintColor: inactiveColor,
                tabBarStyle: {
                    backgroundColor: bgColor,
                    borderTopWidth: 1,
                    borderTopColor: isDark ? '#2C2C2E' : '#E5E5EA',
                    height: 60,
                    paddingBottom: 8,
                    paddingTop: 8,
                },
                tabBarLabelStyle: {
                    fontSize: 12,
                    fontWeight: '600',
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Home',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="home" size={size} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="profile"
                options={{
                    href: null, // Hide from tab bar
                }}
            />
            <Tabs.Screen
                name="about"
                options={{
                    title: 'Tentang',
                    tabBarIcon: ({ color, size }) => (
                        <Ionicons name="information-circle" size={size} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}
