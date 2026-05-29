// hooks/useNotificationPolling.ts
import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../redux/store';
import { getNotification } from '../redux/slices/notification';

const POLL_INTERVAL = 30000; // 30 seconds

export const useNotificationPolling = () => {
    const dispatch = useDispatch<AppDispatch>();
    const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
    const isOnlineRef = useRef<boolean>(true);
    const appStateRef = useRef<AppStateStatus>(AppState.currentState);

    const startPolling = () => {
        // Avoid duplicate intervals
        if (intervalRef.current) return;

        intervalRef.current = setInterval(() => {
            // Only fetch if online AND app is in foreground
            if (isOnlineRef.current && appStateRef.current === 'active') {
                dispatch(getNotification());
            }
        }, POLL_INTERVAL);
    };

    const stopPolling = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    useEffect(() => {
        // 1. Fetch immediately on mount
        dispatch(getNotification());

        // 2. Start polling
        startPolling();

        // 3. Listen to network changes
        const unsubscribeNet = NetInfo.addEventListener((state) => {
            isOnlineRef.current = !!state.isConnected;
        });

        // 4. Listen to app going background/foreground
        const appStateSub = AppState.addEventListener('change', (nextState) => {
            appStateRef.current = nextState;

            if (nextState === 'active') {
                // App came to foreground — fetch immediately + resume polling
                dispatch(getNotification());
                startPolling();
            } else {
                // App went to background — stop polling to save battery
                stopPolling();
            }
        });

        // 5. Cleanup on unmount
        return () => {
            stopPolling();
            unsubscribeNet();
            appStateSub.remove();
        };
    }, []);
};