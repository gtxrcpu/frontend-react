import React from 'react';
import { useNotifications } from '../context/NotificationContext';
import NotificationBanner from './NotificationBanner';

/**
 * Wrapper component that shows notification banner when there's a foreground notification
 * This should be placed at the root level of the app
 */
export default function NotificationBannerWrapper() {
    const { currentNotification, dismissCurrentNotification } = useNotifications();

    return (
        <NotificationBanner
            notification={currentNotification}
            onDismiss={dismissCurrentNotification}
            autoDismissDelay={5000}
        />
    );
}
