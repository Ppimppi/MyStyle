"use client";

import Link from "next/link";
import { useState } from "react";
import styles from "./preferences.module.css";

export default function PreferencesPage() {
    const [message, setMessage] = useState("");

    const [messages, setMessages] = useState([
        {
            role: "ai",
            text: "안녕하세요! 좋아하는 스타일과 싫어하는 스타일을 알려주세요."
        }
    ]);

    const [preferences, setPreferences] = useState({
        likes: [],
        dislikes: []
    });

    const [loading, setLoading] = useState(false);

    async function sendMessage(event) {
        event.preventDefault();

        if (!message.trim() || loading) return;

        const input = message.trim();

        setMessages(prev => [
            ...prev,
            { role: "user", text: input }
        ]);

        setMessage("");
        setLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: input
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error);
            }

            setMessages(prev => [
                ...prev,
                { role: "ai", text: data.reply }
            ]);

            const newLikes = data.likes || [];
            const newDislikes = data.dislikes || [];

            setPreferences(prev => ({
                likes: [...new Set([
                    ...prev.likes,
                    ...newLikes
                ])].filter(
                    item => !newDislikes.includes(item)
                ),

                dislikes: [...new Set([
                    ...prev.dislikes,
                    ...newDislikes
                ])].filter(
                    item => !newLikes.includes(item)
                )
            }));

        } catch (error) {
            setMessages(prev => [
                ...prev,
                {
                    role: "ai",
                    text: "응답에 실패했습니다. 다시 시도해 주세요."
                }
            ]);
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className={styles.container}>

            <header className={styles.header}>
    <Link href="/" className={styles.homeButton}>
        ← Home
    </Link>

    <h1>Preferences</h1>
    <p>Organize Your Style Preferences</p>
</header>

            <div className={styles.dashboard}>

                <section className={styles.panel}>

                    <div className={styles.panelHeader}>
                        <h2>AI Chat</h2>
                        <span className={styles.subtitle}>
                            패션 취향 상담
                        </span>
                    </div>

                    <div
                        className={styles.chatArea}
                        aria-live="polite"
                    >
                        {messages.map((item, index) => (
                            <div
                                key={index}
                                className={
                                    item.role === "user"
                                        ? styles.userRow
                                        : styles.aiRow
                                }
                            >
                                <div
                                    className={
                                        item.role === "user"
                                            ? styles.userBubble
                                            : styles.aiBubble
                                    }
                                >
                                    {item.text}
                                </div>
                            </div>
                        ))}

                        {loading && (
                            <p className={styles.loading}>
                                AI가 분석하고 있습니다...
                            </p>
                        )}
                    </div>

                    <form
                        onSubmit={sendMessage}
                        className={styles.inputArea}
                    >
                        <input
                            value={message}
                            onChange={e =>
                                setMessage(e.target.value)
                            }
                            placeholder="취향을 입력하세요..."
                            aria-label="패션 취향 입력"
                        />

                        <button
                            type="submit"
                            disabled={
                                loading || !message.trim()
                            }
                        >
                            전송
                        </button>
                    </form>

                </section>

                <section className={styles.panel}>

                    <div className={styles.panelHeader}>
                        <h2>Likes</h2>
                        <span className={styles.subtitle}>
                            선호 스타일 · {preferences.likes.length}
                        </span>
                    </div>

                    <div className={styles.preferenceGrid}>
                        {preferences.likes.map(item => (
                            <div
                                key={item}
                                className={styles.likeCard}
                            >
                                <span>♡</span>
                                <strong>{item}</strong>
                            </div>
                        ))}
                    </div>

                    {preferences.likes.length === 0 && (
                        <p className={styles.empty}>
                            등록된 선호 스타일이 없습니다.
                        </p>
                    )}

                </section>

                <section className={styles.panel}>

                    <div className={styles.panelHeader}>
                        <h2>Dislikes</h2>
                        <span className={styles.subtitle}>
                            비선호 스타일 · {preferences.dislikes.length}
                        </span>
                    </div>

                    <div className={styles.preferenceGrid}>
                        {preferences.dislikes.map(item => (
                            <div
                                key={item}
                                className={styles.dislikeCard}
                            >
                                <span>×</span>
                                <strong>{item}</strong>
                            </div>
                        ))}
                    </div>

                    {preferences.dislikes.length === 0 && (
                        <p className={styles.empty}>
                            등록된 비선호 스타일이 없습니다.
                        </p>
                    )}

                </section>

            </div>

            <footer className={styles.footer}>
                MyStyleAI · AI Preference Analysis
            </footer>

        </main>
    );
}