import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "../../components/navbar/navbar";
import {
    getConversations,
    getMessages,
    sendMessage as sendMessageRequest,
    searchRecipients as searchRecipientsRequest,
    getMessagingRecipient,
    createConversation as createConversationRequest
} from "../services/message_service";
import "./messages.css";

export default function Messages() {
    const storedUser = localStorage.getItem("loggedInUser");
    const user = storedUser ? JSON.parse(storedUser) : null;
    const isPatient = user?.userRole === "PATIENT";

    const [conversations, setConversations] = useState([]);
    const [selectedConversation, setSelectedConversation] = useState(null);
    const [messages, setMessages] = useState([]);

    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [showNewMessage, setShowNewMessage] = useState(false);
    const [recipientRole, setRecipientRole] = useState("DOCTOR");
    const [recipientName, setRecipientName] = useState("");
    const [recipients, setRecipients] = useState([]);
    const [selectedRecipient, setSelectedRecipient] = useState(null);
    const [subject, setSubject] = useState("");
    const [initialMessage, setInitialMessage] = useState("");
    const [searching, setSearching] = useState(false);

    async function loadConversations() {
        try {
            const data = await getConversations(user.userId);
            setConversations(data);
        }
        catch (err) {
            setError(err.message || "Could not load conversations.");
        }
        finally {
            setLoading(false);
        }
    }

    async function openConversation(conversation) {
        setSelectedConversation(conversation);
        setMessages([]);
        setShowNewMessage(false);
        setError("");

        try {
            const data = await getMessages(conversation.id, user.userId);
            setMessages(data);
        }
        catch (err) {
            setError(err.message || "Could not load messages.");
        }
    }

    async function handleSendMessage(event) {
        event.preventDefault();

        if (!newMessage.trim() || !selectedConversation) {
            return;
        }

        try {
            await sendMessageRequest(
                selectedConversation.id,
                user.userId,
                newMessage
            );

            setNewMessage("");
            await openConversation(selectedConversation);
        }
        catch (err) {
            setError(err.message || "Could not send message.");
        }
    }

    async function handleSearchRecipients(event) {
        event.preventDefault();
        setError("");
        setSelectedRecipient(null);
        setRecipients([]);

        if (recipientName.trim().length < 2) {
            setError("Enter at least two characters.");
            return;
        }

        setSearching(true);

        try {
            const data = await searchRecipientsRequest(
                recipientName,
                recipientRole
            );

            setRecipients(data);
        }
        catch (err) {
            setError(err.message || "Recipients unreachable");
        }
        finally {
            setSearching(false);
        }
    }

    async function handleCreateConversation(event) {
        event.preventDefault();
        setError("");

        if (!selectedRecipient) {
            setError("Select a recipient");
            return;
        }

        try {
            const recipient = await getMessagingRecipient(
                recipientRole,
                selectedRecipient.id
            );

            await createConversationRequest(
                user.userId,
                recipient.userId,
                subject,
                initialMessage
            );

            setShowNewMessage(false);
            setSubject("");
            setInitialMessage("");
            setRecipientName("");
            setRecipients([]);
            setSelectedRecipient(null);

            await loadConversations();
        }
        catch (err) {
            setError(err.message || "Could not create conversation");
        }
    }

    useEffect(() => {
        if (user) {
            loadConversations();
        }
    }, []);

    if (!storedUser) {
        return <Navigate to="/login" replace />;
    }

    return (
        <>
            <Navbar />

            <main className="messages-page">
                <h1>Messages</h1>

                {error && <p className="messages-error">{error}</p>}

                <div className="messages-layout">
                    <section className="conversation-list">
                        <h2>Inbox</h2>

                        {isPatient && (
                            <button
                                className="new-message-button"
                                onClick={() => {
                                    setShowNewMessage(true);
                                    setSelectedConversation(null);
                                    setError("");
                                }}
                            >
                                + New message
                            </button>
                        )}

                        {loading ? (
                            <p>Loading conversations...</p>
                        ) : conversations.length === 0 ? (
                            <p>No conversations yet.</p>
                        ) : (
                            conversations.map((conversation) => (
                                <button
                                    key={conversation.id}
                                    className={`conversation-item ${
                                        selectedConversation?.id === conversation.id
                                            ? "selected"
                                            : ""
                                    }`}
                                    onClick={() => openConversation(conversation)}
                                >
                                    <strong>{conversation.subject}</strong>
                                    <span>
                                        {isPatient
                                            ? conversation.recipientUsername
                                            : conversation.patientName}
                                    </span>
                                </button>
                            ))
                        )}
                    </section>

                    <section className="conversation-view">
                        {showNewMessage ? (
                            <>
                                <h2>New message</h2>

                                <form
                                    className="new-conversation-form"
                                    onSubmit={handleCreateConversation}
                                >
                                    <label>Contact</label>

                                    <select
                                        value={recipientRole}
                                        onChange={(event) => {
                                            setRecipientRole(event.target.value);
                                            setRecipients([]);
                                            setSelectedRecipient(null);
                                        }}
                                    >
                                        <option value="DOCTOR">Doctor</option>
                                        <option value="STAFF">Staff</option>
                                    </select>

                                    <label>Search by name</label>

                                    <div className="recipient-search">
                                        <input
                                            value={recipientName}
                                            onChange={(event) => setRecipientName(event.target.value)}
                                            placeholder="Enter a name"
                                        />

                                        <button
                                            type="button"
                                            onClick={handleSearchRecipients}
                                            disabled={searching}
                                        >
                                            {searching ? "Searching" : "Search"}
                                        </button>
                                    </div>

                                    {recipients.map((recipient) => (
                                        <button
                                            type="button"
                                            key={recipient.id}
                                            className={`recipient-item ${
                                                selectedRecipient?.id === recipient.id
                                                    ? "selected"
                                                    : ""
                                            }`}
                                            onClick={() => setSelectedRecipient(recipient)}
                                        >
                                            {recipient.name}
                                        </button>
                                    ))}

                                    {selectedRecipient && (
                                        <p>
                                            Selected: <strong>{selectedRecipient.name}</strong>
                                        </p>
                                    )}

                                    <label>Subject</label>
                                    <input
                                        value={subject}
                                        onChange={(event) => setSubject(event.target.value)}
                                        placeholder="Subject"
                                        required
                                    />

                                    <label>Message</label>
                                    <textarea
                                        value={initialMessage}
                                        onChange={(event) => setInitialMessage(event.target.value)}
                                        placeholder="Write your message"
                                        required
                                    />

                                    <button type="submit">Send message</button>
                                </form>
                            </>
                        ) : selectedConversation ? (
                            <>
                                <h2>{selectedConversation.subject}</h2>

                                <div className="message-list">
                                    {messages.map((message) => (
                                        <div
                                            key={message.id}
                                            className={`message ${
                                                message.senderId === user.userId
                                                    ? "sent"
                                                    : "received"
                                            }`}
                                        >
                                            <strong>{message.senderUsername}</strong>
                                            <p>{message.content}</p>
                                            <small>
                                                {new Date(message.sentAt).toLocaleString()}
                                            </small>
                                        </div>
                                    ))}
                                </div>

                                <form onSubmit={handleSendMessage} className="message-form">
                                    <input
                                        type="text"
                                        placeholder="Write a message"
                                        value={newMessage}
                                        onChange={(event) => setNewMessage(event.target.value)}
                                    />
                                    <button type="submit">Send</button>
                                </form>
                            </>
                        ) : (
                            <p>Select a conversation to read your messages.</p>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
