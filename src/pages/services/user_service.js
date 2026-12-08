
const USER_API = "http://localhost:8081";
const PRACTITIONER_API = "http://localhost:8083";

export async function login(username, password) {
    const response = await fetch(`${USER_API}/api/accounts/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ username, password })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(error || "Login failed.");
    }

    return await response.json();
}

export async function getOrganizations(signal) {
    const response = await fetch(`${PRACTITIONER_API}/api/doctors/organizations`, {
        signal: signal
    });

    if (!response.ok) {
        throw new Error("Could not load organizations.");
    }

    return await response.json();
}

export async function getLocations(signal) {
    const response = await fetch(`${PRACTITIONER_API}/api/doctors/locations`, {
        signal: signal
    });

    if (!response.ok) {
        throw new Error("Could not load locations.");
    }

    return await response.json();
}

export async function createPatientAccount(accountData) {
    const response = await fetch(`${USER_API}/api/accounts/patient`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(accountData)
    });

    const responseText = await response.text();

    if (!response.ok) {
        throw new Error(responseText || `Account creation failed (${response.status}).`);
    }

    return responseText;
}

export async function registerPractitioner(accountData) {
    const response = await fetch(`${PRACTITIONER_API}/api/doctors/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(accountData)
    });

    const responseText = await response.text();

    if (!response.ok) {
        throw new Error(responseText || `Account creation failed (${response.status})`);
    }

    return responseText;
}
