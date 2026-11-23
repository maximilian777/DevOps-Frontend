
const API_URL = "http://localhost:8080/api/messages";
const DOCTOR_API = "http://localhost:8080/api/doctors";

export async function getConversations(userId) {
    const response = await fetch(`${API_URL}/conversations?userId=${userId}`);

    if (!response.ok) {
        throw new Error(await response.text() || "Could not load conversations.");
    }

    return await response.json();
}

export async function getMessages(conversationId, userId) {
    const response = await fetch(
        `${API_URL}/conversations/${conversationId}?userId=${userId}`
    );

    if (!response.ok) {
        throw new Error(await response.text() || "Could not load messages.");
    }

    return await response.json();
}

export async function sendMessage(conversationId, userId, content) {
    const response = await fetch(`${API_URL}/conversations/${conversationId}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            userId: userId,
            content: content
        })
    });

    if (!response.ok) {
        throw new Error(await response.text() || "Could not send message.");
    }
}

export async function searchRecipients(name, role) {
    const response = await fetch(
        `${DOCTOR_API}/search?name=${encodeURIComponent(name)}&role=${role}`
    );

    if (!response.ok) {
        throw new Error(await response.text() || "Could not search for recipients.");
    }

    return await response.json();
}

export async function getMessagingRecipient(role, recipientId) {
    const response = await fetch(
        `${DOCTOR_API}/messaging-recipient/${role}/${recipientId}`
    );

    if (!response.ok) {
        throw new Error(await response.text() || "Could not find recipient.");
    }

    return await response.json();
}

export async function createConversation(userId, recipientUserId, subject, content) {
    const response = await fetch(`${API_URL}/conversations`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            userId: userId,
            recipientUserId: recipientUserId,
            subject: subject,
            content: content
        })
    });

    if (!response.ok) {
        throw new Error(await response.text() || "Could not create conversation.");
    }
}
