const API_URL = "http://localhost:8080";

export async function searchPatients(name) {
    const response = await fetch(
        `${API_URL}/api/patients/search?name=${encodeURIComponent(name)}`
    );

    if (!response.ok) {
        throw new Error("Could not search for patients.");
    }

    return await response.json();
}

export async function getPatient(patientId) {
    const response = await fetch(`${API_URL}/api/patients/${patientId}`);

    if (!response.ok) {
        throw new Error("Could not retrieve patient information.");
    }

    return await response.json();
}

export async function getPatientRecord(patientId) {
    const response = await fetch(`${API_URL}/api/patients/${patientId}/record`);

    if (!response.ok) {
        throw new Error("Could not load medical journal.");
    }

    return await response.json();
}

export async function createObservation(patientId, userId, content) {
    const response = await fetch(`${API_URL}/api/patients/${patientId}/observations`, {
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
        throw new Error("Could not create observation.");
    }
}

export async function createCondition(patientId, userId, name, description, status) {
    const response = await fetch(`${API_URL}/api/patients/${patientId}/conditions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            userId: userId,
            name: name,
            description: description,
            status: status
        })
    });

    if (!response.ok) {
        throw new Error("Could not create condition.");
    }
}