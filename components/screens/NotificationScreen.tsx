import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    View,
    Text,
    FlatList,
    TouchableOpacity,
    AppState,
    AppStateStatus,
    RefreshControl,
    ActivityIndicator,
    Animated,
    useColorScheme,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useAppDispatch, useAppSelector } from '../../redux/hooks';
import { getNotification, markAllReadLocal } from '../../redux/slices/notification';
import api from '../../utils/axios/axios';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Notification {
    id: string;
    userId: string;
    title: string;
    message: string;
    type: string;
    isRead: boolean;
    applicationId: string;
    createdAt: string;
    updatedAt: string;
}

// ─── Constants ────────────────────────────────────────────────────────────────
const POLL_INTERVAL = 25000;

const TYPE_CONFIG: Record<string, { icon: string; color: string; iconBgLight: string; iconBgDark: string; accent: string }> = {
    APPLICATION_STATUS: {
        icon: 'document-text-outline',
        color: '#3b82f6',
        iconBgLight: 'bg-blue-50',
        iconBgDark: 'dark:bg-blue-950',
        accent: 'border-l-blue-500',
    },
    INTERVIEW_SCHEDULED: {
        icon: 'calendar-outline',
        color: '#8b5cf6',
        iconBgLight: 'bg-violet-50',
        iconBgDark: 'dark:bg-violet-950',
        accent: 'border-l-violet-500',
    },
    NEW_JOB: {
        icon: 'briefcase-outline',
        color: '#10b981',
        iconBgLight: 'bg-emerald-50',
        iconBgDark: 'dark:bg-emerald-950',
        accent: 'border-l-emerald-500',
    },
    DEFAULT: {
        icon: 'notifications-outline',
        color: '#f59e0b',
        iconBgLight: 'bg-amber-50',
        iconBgDark: 'dark:bg-amber-950',
        accent: 'border-l-amber-500',
    },
};

function getTypeConfig(type: string) {
    return TYPE_CONFIG[type] ?? TYPE_CONFIG.DEFAULT;
}

// ─── Date helpers ─────────────────────────────────────────────────────────────
function formatGroup(dateStr: string): string {
    const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 86_400_000);
    if (diff === 0) return 'Today';
    if (diff === 1) return 'Yesterday';
    if (diff < 7)  return 'This Week';
    return 'Older';
}

function formatTime(dateStr: string): string {
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function groupNotifications(notifications: Notification[]): { title: string; data: Notification[] }[] {
    const groups: Record<string, Notification[]> = {};
    const order = ['Today', 'Yesterday', 'This Week', 'Older'];
    notifications.forEach(n => {
        const g = formatGroup(n.createdAt);
        if (!groups[g]) groups[g] = [];
        groups[g].push(n);
    });
    return order.filter(o => groups[o]).map(o => ({ title: o, data: groups[o] }));
}

// ─── NotificationCard ─────────────────────────────────────────────────────────
const NotificationCard = ({ item, isDark }: { item: Notification; isDark: boolean }) => {
    const cfg = getTypeConfig(item.type);
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }).start();
    }, []);

    return (
        <Animated.View style={{ opacity: fadeAnim }}>
            <View
                className={[
                    'flex-row items-start rounded-2xl border mb-3 p-4 relative',
                    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100',
                    !item.isRead ? `border-l-[3px] ${cfg.accent}` : '',
                ].join(' ')}
            >
                {/* Icon bubble */}
                <View className={`w-10 h-10 rounded-xl items-center justify-center mr-3 shrink-0 ${cfg.iconBgLight} ${cfg.iconBgDark}`}>
                    <Icon name={cfg.icon} size={20} color={cfg.color} />
                </View>

                {/* Text content */}
                <View className="flex-1">
                    <View className="flex-row justify-between items-center mb-1">
                        <Text
                            className={`text-sm font-semibold flex-1 mr-2 ${isDark ? 'text-gray-100' : 'text-gray-900'}`}
                            numberOfLines={1}
                        >
                            {item.title}
                        </Text>
                        <Text className={`text-xs font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            {formatTime(item.createdAt)}
                        </Text>
                    </View>
                    <Text
                        className={`text-[13px] leading-5 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}
                        numberOfLines={2}
                    >
                        {item.message}
                    </Text>
                </View>

                {/* Unread dot */}
                {!item.isRead && (
                    <View
                        className="absolute top-3 right-3 w-2 h-2 rounded-full"
                        style={{ backgroundColor: cfg.color }}
                    />
                )}
            </View>
        </Animated.View>
    );
};

// ─── Group Header ─────────────────────────────────────────────────────────────
const GroupHeader = ({ title, isDark }: { title: string; isDark: boolean }) => (
    <View className="flex-row items-center mt-5 mb-2">
        <Text className={`text-[10px] font-bold uppercase tracking-widest mr-2 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            {title}
        </Text>
        <View className={`flex-1 h-px ${isDark ? 'bg-gray-700' : 'bg-gray-200'}`} />
    </View>
);

// ─── Empty State ──────────────────────────────────────────────────────────────
const EmptyState = ({ isDark }: { isDark: boolean }) => (
    <View className="flex-1 items-center justify-center py-16">
        <View className={`w-20 h-20 rounded-full items-center justify-center mb-5 ${isDark ? 'bg-gray-800' : 'bg-gray-100'}`}>
            <Icon name="notifications-off-outline" size={38} color={isDark ? '#4b5563' : '#9ca3af'} />
        </View>
        <Text className={`text-lg font-bold mb-2 ${isDark ? 'text-gray-200' : 'text-gray-900'}`}>
            You're all caught up!
        </Text>
        <Text className={`text-sm text-center leading-5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
            New notifications will appear{'\n'}here as they arrive.
        </Text>
    </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────
export const NotificationScreen = () => {
    const isDark = useColorScheme() === 'dark';
    const dispatch = useAppDispatch();
    const { notifications, unreadCount, loading } = useAppSelector(s => s.notification);

    const [refreshing, setRefreshing] = useState(false);
    const [markingRead, setMarkingRead] = useState(false);

    const intervalRef   = useRef<ReturnType<typeof setInterval> | null>(null);
    const appStateRef   = useRef<AppStateStatus>(AppState.currentState);
    const isFocusedRef  = useRef(false);

    // ── Fetch ──────────────────────────────────────────────────────────────
    const fetchNotifications = useCallback(() => {
        dispatch(getNotification());
    }, [dispatch]);

    // ── Smart polling ──────────────────────────────────────────────────────
    const startPolling = useCallback(() => {
        if (intervalRef.current) return;
        fetchNotifications();
        intervalRef.current = setInterval(() => {
            if (appStateRef.current === 'active') fetchNotifications();
        }, POLL_INTERVAL);
    }, [fetchNotifications]);

    const stopPolling = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    useEffect(() => {
        const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
            appStateRef.current = next;
            if (next === 'active' && isFocusedRef.current) startPolling();
            else stopPolling();
        });
        return () => sub.remove();
    }, [startPolling, stopPolling]);

    useFocusEffect(
        useCallback(() => {
            isFocusedRef.current = true;
            startPolling();
            return () => {
                isFocusedRef.current = false;
                stopPolling();
            };
        }, [startPolling, stopPolling])
    );

    // ── Pull-to-refresh ────────────────────────────────────────────────────
    const onRefresh = useCallback(async () => {
        setRefreshing(true);
        await dispatch(getNotification());
        setRefreshing(false);
    }, [dispatch]);

    // ── Mark all as read ───────────────────────────────────────────────────
    const handleMarkAllRead = useCallback(async () => {
        if (markingRead || unreadCount === 0) return;
        setMarkingRead(true);
        dispatch(markAllReadLocal());
        try {
            await api.patch('/notification');
        } catch {
            fetchNotifications();
        } finally {
            setMarkingRead(false);
        }
    }, [markingRead, unreadCount, dispatch, fetchNotifications]);

    // ── Build flat list data ───────────────────────────────────────────────
    type ListItem =
        | { kind: 'header'; key: string; title: string }
        | { kind: 'card';   key: string; item: Notification };

    const listData: ListItem[] = [];
    groupNotifications(notifications).forEach(g => {
        listData.push({ kind: 'header', key: `header-${g.title}`, title: g.title });
        g.data.forEach(n => listData.push({ kind: 'card', key: n.id, item: n }));
    });

    // ── Render ─────────────────────────────────────────────────────────────
    return (
        <View className={`flex-1 ${isDark ? 'bg-gray-900' : 'bg-gray-50'}`}>

            {/* ── Header ── */}
            <View className={`flex-row items-center justify-between px-5 pt-14 pb-4 border-b ${isDark ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-100'}`}>
                <View>
                    <Text className={`text-2xl font-bold tracking-tight ${isDark ? 'text-gray-50' : 'text-gray-900'}`}>
                        Notifications
                    </Text>
                    {unreadCount > 0 && (
                        <Text className={`text-xs font-medium mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                            {unreadCount} unread
                        </Text>
                    )}
                </View>

                {unreadCount > 0 && (
                    <TouchableOpacity
                        onPress={handleMarkAllRead}
                        disabled={markingRead}
                        className={`flex-row items-center gap-1 px-3 py-1.5 rounded-full ${isDark ? 'bg-blue-950' : 'bg-blue-50'}`}
                        activeOpacity={0.7}
                    >
                        {markingRead
                            ? <ActivityIndicator size={12} color="#3b82f6" />
                            : <Icon name="checkmark-done-outline" size={14} color="#3b82f6" />
                        }
                        <Text className="text-xs font-semibold text-blue-500 ml-1">
                            Mark all read
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            {/* ── Initial loading ── */}
            {loading && notifications.length === 0 && (
                <View className="flex-1 items-center justify-center gap-3">
                    <ActivityIndicator size="large" color="#3b82f6" />
                    <Text className={`text-sm font-medium ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                        Loading notifications…
                    </Text>
                </View>
            )}

            {/* ── List ── */}
            {(!loading || notifications.length > 0) && (
                <FlatList
                    data={listData}
                    keyExtractor={i => i.key}
                    contentContainerStyle={listData.length === 0 ? { flex: 1 } : { paddingHorizontal: 16, paddingBottom: 24, paddingTop: 8 }}
                    refreshControl={
                        <RefreshControl
                            refreshing={refreshing}
                            onRefresh={onRefresh}
                            colors={['#3b82f6']}
                            tintColor="#3b82f6"
                        />
                    }
                    renderItem={({ item }) => {
                        if (item.kind === 'header') {
                            return <GroupHeader title={item.title} isDark={isDark} />;
                        }
                        return <NotificationCard item={item.item} isDark={isDark} />;
                    }}
                    ListEmptyComponent={<EmptyState isDark={isDark} />}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
};
