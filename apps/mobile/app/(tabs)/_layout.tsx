import React from 'react';
import { Tabs } from 'expo-router';
import { Bell, Car, Layers, User } from 'lucide-react-native';
import { useMobileGroupDrive } from '../../src/lib/store-provider';
import { Colors } from '../../src/theme';

export default function TabsLayout() {
  const { store } = useMobileGroupDrive();
  const user = store.getCurrentUser();
  const unreadCount = store
    .getNotificationsForUser(user.id)
    .filter((n) => !n.is_read).length;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textMuted,
        tabBarStyle: {
          backgroundColor: Colors.white,
          borderTopColor: Colors.border,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
        },
        headerStyle: { backgroundColor: Colors.white },
        headerTitleStyle: { fontWeight: '800', color: Colors.text },
      }}
    >
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Explore',
          tabBarIcon: ({ color, size }) => <Car color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="my-groups"
        options={{
          title: 'My Groups',
          tabBarIcon: ({ color, size }) => <Layers color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="notifications"
        options={{
          title: 'Alerts',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarIcon: ({ color, size }) => <Bell color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
        }}
      />
    </Tabs>
  );
}
