import { createContext, useContext, useState, useEffect, useRef } from "react";
import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import axios from "../api/axiosConfig";
import toast from "react-hot-toast";

const NotificationContext = createContext();

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [lastNotification, setLastNotification] = useState(null);
  const stompClientRef = useRef(null);
  const notifChannelRef = useRef(null);

  useEffect(() => {
    fetchNotifications();

    // 1. Cross-window broadcast channel for notifications
    const channel = new BroadcastChannel("travelsync_notifications_channel");
    notifChannelRef.current = channel;

    channel.onmessage = (event) => {
      if (event.data) {
        const notif = event.data;
        setNotifications((prev) => [notif, ...prev]);
        setUnreadCount((prev) => prev + 1);
        setLastNotification(notif);
        toast(notif.message, {
          icon: notif.icon || "🔔",
          duration: 5000,
          style: {
            borderRadius: "16px",
            background: "#1e293b",
            color: "#fff",
            fontWeight: "bold",
            fontSize: "13px",
          },
        });
      }
    };

    // 2. Storage event listener for incognito windows
    const handleStorage = (e) => {
      if (e.key === "travelsync_broadcast_notification" && e.newValue) {
        try {
          const notif = JSON.parse(e.newValue);
          setNotifications((prev) => [notif, ...prev]);
          setUnreadCount((prev) => prev + 1);
          setLastNotification(notif);
          toast(notif.message, {
            icon: notif.icon || "🔔",
            duration: 5000,
            style: {
              borderRadius: "16px",
              background: "#1e293b",
              color: "#fff",
              fontWeight: "bold",
              fontSize: "13px",
            },
          });
        } catch (err) {}
      }
    };
    window.addEventListener("storage", handleStorage);

    // 3. Optional WebSocket STOMP
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const wsUrl = import.meta.env.VITE_WS_URL || "http://localhost:8080/ws";
        const socket = new SockJS(wsUrl);
        const stompClient = new Client({
          webSocketFactory: () => socket,
          connectHeaders: { Authorization: `Bearer ${token}` },
          onConnect: () => {
            stompClient.subscribe("/user/queue/notifications", (message) => {
              if (message.body) {
                const newNotification = JSON.parse(message.body);
                setNotifications((prev) => [newNotification, ...prev]);
                setUnreadCount((prev) => prev + 1);
                setLastNotification(newNotification);
              }
            });
          },
          onStompError: () => {},
        });
        stompClient.activate();
        stompClientRef.current = stompClient;
      } catch (e) {}
    }

    return () => {
      channel.close();
      window.removeEventListener("storage", handleStorage);
      if (stompClientRef.current?.active) stompClientRef.current.deactivate();
    };
  }, []);

  const fetchNotifications = async () => {
    try {
      const response = await axios.get("/notifications");
      setNotifications(response.data);
      setUnreadCount(response.data.filter((n) => !n.read).length);
    } catch (error) {
      // Fallback to local storage notifications
      const local = localStorage.getItem("travelsync_notifications");
      if (local) {
        try {
          const parsed = JSON.parse(local);
          setNotifications(parsed);
          setUnreadCount(parsed.filter((n) => !n.read).length);
        } catch (e) {}
      }
    }
  };

  const addNotification = (notif) => {
    const newNotif = {
      id: Date.now(),
      title: notif.title || "Trip Notification",
      message: notif.message,
      icon: notif.icon || "🔔",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      ...notif,
    };

    setNotifications((prev) => {
      const updated = [newNotif, ...prev];
      localStorage.setItem("travelsync_notifications", JSON.stringify(updated));
      return updated;
    });
    setUnreadCount((prev) => prev + 1);

    // Broadcast to other windows
    try {
      if (notifChannelRef.current) {
        notifChannelRef.current.postMessage(newNotif);
      }
      localStorage.setItem("travelsync_broadcast_notification", JSON.stringify(newNotif));
    } catch (e) {}

    toast(newNotif.message, {
      icon: newNotif.icon || "🔔",
      duration: 5000,
      style: {
        borderRadius: "16px",
        background: "#1e293b",
        color: "#fff",
        fontWeight: "bold",
        fontSize: "13px",
      },
    });
  };

  const markAsRead = async (id) => {
    try {
      await axios.post(`/notifications/${id}/read`);
    } catch (error) {}
    setNotifications((prev) => {
      const updated = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      localStorage.setItem("travelsync_notifications", JSON.stringify(updated));
      return updated;
    });
    setUnreadCount((prev) => Math.max(0, prev - 1));
  };

  const markAllAsRead = async () => {
    try {
      await axios.post("/notifications/read-all");
    } catch (error) {}
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      localStorage.setItem("travelsync_notifications", JSON.stringify(updated));
      return updated;
    });
    setUnreadCount(0);
  };

  const clearLastNotification = () => {
    setLastNotification(null);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        lastNotification,
        addNotification,
        markAsRead,
        markAllAsRead,
        clearLastNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  return useContext(NotificationContext);
}
