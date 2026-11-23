import { useCallback, useEffect, useState } from "react";
import {
    getPatientRecord,
    createObservation,
    createCondition
} from "../../pages/services/patient_service";

import "./medical_journal.css";

function formatDate(date) {
    if (!date) return "Date unavailable";
    return new Date(date).toLocaleString();
}

function JournalSection({ title, items, dateField, renderDetails }) {
    return (
        <details className="journal-section">
            <summary>
                <span>{title}</span>
                <span className="journal-count">{items.length}</span>
            </summary>

            <div className="journal-items">
                {items.length === 0 ? (
                    <p className="journal-empty">
                        No {title.toLowerCase()} recorded.
                    </p>
                ) : (
                    items.map((item) => (
                        <details className="journal-item" key={item.id}>
                            <summary>
                                <span>{item.name || item.content || item.reason || title}</span>
                                <span className="journal-date">
                                    {formatDate(item[dateField])}
                                </span>
                            </summary>

                            <div className="journal-details">
                                {renderDetails(item)}
                            </div>
                        </details>
                    ))
                )}
            </div>
        </details>
    );
}

export default function MedicalJournal({ patientId }) {
    const storedUser = localStorage.getItem("loggedInUser");
    const user = storedUser ? JSON.parse(storedUser) : null;

    const role = user ? user.userRole || user.role : "";
    const canEdit = role === "DOCTOR" || role === "STAFF";

    const [record, setRecord] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [observationContent, setObservationContent] = useState("");
    const [conditionName, setConditionName] = useState("");
    const [conditionDescription, setConditionDescription] = useState("");
    const [conditionStatus, setConditionStatus] = useState("Active");

    const [savingObservation, setSavingObservation] = useState(false);
    const [savingCondition, setSavingCondition] = useState(false);
    const [formMessage, setFormMessage] = useState("");
    const [formError, setFormError] = useState("");

    const fetchRecord = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getPatientRecord(patientId);
            setRecord(data);
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setLoading(false);
        }
    }, [patientId]);

    useEffect(() => {
        if (patientId) {
            fetchRecord();
        }
        else {
            setError("No patient ID provided.");
            setLoading(false);
        }
    }, [patientId, fetchRecord]);

    async function addObservation(event) {
        event.preventDefault();

        setFormMessage("");
        setFormError("");

        if (!observationContent.trim()) {
            setFormError("Please enter an observation.");
            return;
        }

        if (!user || !user.userId) {
            setFormError("Could not identify the logged-in user. Please log in again.");
            return;
        }

        try {
            setSavingObservation(true);

            await createObservation(
                patientId,
                Number(user.userId),
                observationContent
            );

            setObservationContent("");
            setFormMessage("Observation added successfully.");

            await fetchRecord();
        }
        catch (err) {
            setFormError(err.message);
        }
        finally {
            setSavingObservation(false);
        }
    }

    async function addCondition(event) {
        event.preventDefault();

        setFormMessage("");
        setFormError("");

        if (!conditionName.trim()) {
            setFormError("Please enter a condition name.");
            return;
        }

        if (!user || !user.userId) {
            setFormError("Could not identify the logged-in user. Please log in again.");
            return;
        }

        try {
            setSavingCondition(true);

            await createCondition(
                patientId,
                Number(user.userId),
                conditionName,
                conditionDescription,
                conditionStatus
            );

            setConditionName("");
            setConditionDescription("");
            setConditionStatus("Active");
            setFormMessage("Condition added successfully.");

            await fetchRecord();
        }
        catch (err) {
            setFormError(err.message);
        }
        finally {
            setSavingCondition(false);
        }
    }

    if (loading) return <p>Loading medical journal...</p>;
    if (error) return <p className="journal-error">{error}</p>;
    if (!record) return null;

    return (
        <section className="medical-journal">
            <h2>Medical Journal</h2>

            <JournalSection
                title="Conditions"
                items={record.conditions}
                dateField="diagnosedAt"
                renderDetails={(item) => (
                    <>
                        <p><strong>Name:</strong> {item.name}</p>
                        <p><strong>Description:</strong> {item.description || "None"}</p>
                        <p><strong>Status:</strong> {item.status}</p>
                        <p><strong>Diagnosed by:</strong> {item.diagnosedBy}</p>
                    </>
                )}
            />

            <JournalSection
                title="Observations"
                items={record.observations}
                dateField="recordedAt"
                renderDetails={(item) => (
                    <>
                        <p><strong>Content:</strong> {item.content}</p>
                        <p><strong>Recorded by:</strong> {item.createdBy}</p>
                    </>
                )}
            />

            <JournalSection
                title="Encounters"
                items={record.encounters}
                dateField="encounterDate"
                renderDetails={(item) => (
                    <>
                        <p><strong>Reason:</strong> {item.reason || "Not specified"}</p>
                        <p><strong>Organization:</strong> {item.organization}</p>
                        <p><strong>Location:</strong> {item.location}</p>
                        <p><strong>Created by:</strong> {item.createdBy}</p>
                    </>
                )}
            />

            {canEdit && (
                <div className="journal-create-forms">
                    <h3>Add to Medical Journal</h3>

                    <form className="journal-form" onSubmit={addObservation}>
                        <h4>New Observation</h4>

                        <label htmlFor="observation-content">
                            Observation
                        </label>

                        <textarea
                            id="observation-content"
                            value={observationContent}
                            onChange={(event) => setObservationContent(event.target.value)}
                            placeholder="Enter your observation..."
                            rows="4"
                        />

                        <button type="submit" disabled={savingObservation}>
                            {savingObservation ? "Saving..." : "Add Observation"}
                        </button>
                    </form>

                    <form className="journal-form" onSubmit={addCondition}>
                        <h4>New Condition</h4>

                        <label htmlFor="condition-name">
                            Condition Name
                        </label>

                        <input
                            id="condition-name"
                            type="text"
                            value={conditionName}
                            onChange={(event) => setConditionName(event.target.value)}
                            placeholder="Enter condition name..."
                        />

                        <label htmlFor="condition-description">
                            Description
                        </label>

                        <textarea
                            id="condition-description"
                            value={conditionDescription}
                            onChange={(event) => setConditionDescription(event.target.value)}
                            placeholder="Enter a description..."
                            rows="3"
                        />

                        <label htmlFor="condition-status">
                            Status
                        </label>

                        <select
                            id="condition-status"
                            value={conditionStatus}
                            onChange={(event) => setConditionStatus(event.target.value)}
                        >
                            <option value="Active">Active</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Inactive">Inactive</option>
                        </select>

                        <button type="submit" disabled={savingCondition}>
                            {savingCondition ? "Saving..." : "Add Condition"}
                        </button>
                    </form>

                    {formMessage && (
                        <p className="journal-success">{formMessage}</p>
                    )}

                    {formError && (
                        <p className="journal-error">{formError}</p>
                    )}
                </div>
            )}
        </section>
    );
}
