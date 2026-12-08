
const PATIENT_API = "http://localhost:8082";
const SEARCH_API = "http://localhost:8085";

export async function searchPatients(name) {
    const response = await fetch(
        `${SEARCH_API}/api/search/patients?name=${encodeURIComponent(name)}`
    );

    if (!response.ok) {
        throw new Error("Could not search for patients.");
    }

    return await response.json();
}

export async function getPatient(patientId) {
    const response = await fetch(`${PATIENT_API}/api/patients/${patientId}`);

    if (!response.ok) {
        throw new Error("Could not retrieve patient information.");
    }

    return await response.json();
}

export async function getPatientRecord(patientId) {
    const [conditionsResponse, observationsResponse, encountersResponse] =
        await Promise.all([
            fetch(`${PATIENT_API}/api/patients/${patientId}/conditions`),
            fetch(`${PATIENT_API}/api/patients/${patientId}/observations`),
            fetch(`${PATIENT_API}/api/patients/${patientId}/encounters`)
        ]);

    if (!conditionsResponse.ok || !observationsResponse.ok || !encountersResponse.ok) {
        throw new Error("Could not load medical journal.");
    }

    const [conditions, observations, encounters] = await Promise.all([
        conditionsResponse.json(),
        observationsResponse.json(),
        encountersResponse.json()
    ]);

    return {
        conditions,
        observations,
        encounters
    };
}

export async function createObservation(patientId, userId, content) {
    const response = await fetch(
        `${PATIENT_API}/api/patients/${patientId}/observations`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                createdByUserId: userId,
                content: content
            })
        }
    );

    if (!response.ok) {
        throw new Error("Could not create observation.");
    }

    return await response.json();
}

export async function createCondition(patientId, userId, name, description, status) {
    const response = await fetch(
        `${PATIENT_API}/api/patients/${patientId}/conditions`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                diagnosedByUserId: userId,
                name: name,
                description: description,
                status: status
            })
        }
    );

    if (!response.ok) {
        throw new Error("Could not create condition.");
    }

    return await response.json();
}
