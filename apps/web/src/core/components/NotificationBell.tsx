import { useEffect, useState } from "react";
import { Link } from "react-router";
import { apiFetch } from "../api";

interface Notification {
  _id: string;
  message: string;
  link: string;
  read: boolean;
}

export function NotificationBell() {
  const [items, setItems] = useState<Notification[]>([]);
  const [open, setOpen] = useState(false);

  // Check for new notifications now and every 15 seconds
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      apiFetch<Notification[]>("/notifications")
        .then((data) => {
          if (!cancelled) setItems(data);
        })
        .catch(() => {}); // try again on the next tick
    void load();
    const timer = setInterval(load, 15000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  function markRead(id: string) {
    setOpen(false);
    apiFetch(`/notifications/${id}/read`, { method: "PATCH" })
      .then(() => setItems((all) => all.map((n) => (n._id === id ? { ...n, read: true } : n))))
      .catch(() => {});
  }

  const unread = items.filter((n) => !n.read).length;

  return (
    <div className="bell">
      <button type="button" aria-label={`Notifications, ${unread} unread`} onClick={() => setOpen(!open)}>
        🔔 {unread > 0 && unread}
      </button>
      {open && (
        <ul>
          {items.length === 0 && <li>No notifications yet.</li>}
          {items.map((n) => (
            <li key={n._id}>
              <Link className={n.read ? "" : "unread"} to={n.link || "/"} onClick={() => markRead(n._id)}>
                {n.message}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
