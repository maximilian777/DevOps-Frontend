
import { useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "../../components/navbar/navbar";
import MedicalJournal from "../../components/medical_journal/medical_journal";
import "./patient_info.css";

export default function PatientInfo() {
    const storedUser = localStorage.getItem("loggedInUser");

    if (!storedUser) {
        return <Navigate to="/login" replace />;
    }

    const user = JSON.parse(storedUser);
    const role = user.userRole || user.role;

    if (role !== "DOCTOR" && role !== "STAFF") {
        return <Navigate to="/home" replace />;
    }

    const [searchName, setSearchName] = useState("");
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function searchPatients(event) {
        event.preventDefault();

        if (!searchName.trim()) {
            setError("Please enter a patient name.");
            return;
        }

        setLoading(true);
        setError("");
        setSelectedPatient(null);
        setPatients([]);

        try {
            const response = await fetch(
                `http://localhost:8080/api/patients/search?name=${encodeURIComponent(searchName)}`
            );

            if (!response.ok) {
                throw new Error("Patients unsearchable");
            }

            const data = await response.json();
            setPatients(data);

            if (data.length === 0) {
                setError("No patients found.");
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    return (
        <>
            <Navbar />

            <main className="patients-container">
                <h1>Patient Search</h1>

                <p className="patients-description">
                    Search for a patient and their personal medical journal
                </p>

                <form className="patient-search-form" onSubmit={searchPatients}>
                    <input
                        type="text"
                        placeholder="Enter patient name"
                        value={searchName}
                        onChange={(event) => setSearchName(event.target.value)}
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Searching" : "Search"}
                    </button>
                </form>

                {error && <p className="patients-error">{error}</p>}

                {patients.length > 0 && (
                    <section className="patient-results">
                        <h2>Search Results</h2>

                        {patients.map((patient) => (
                            <button
                                type="button"
                                key={patient.id}
                                className={`patient-result ${
                                    selectedPatient?.id === patient.id
                                        ? "selected"
                                        : ""
                                }`}
                                onClick={() => setSelectedPatient(patient)}
                            >
                                <span>{patient.name}</span>
                                <span className="patient-result-info">
                                    {patient.gender} · {patient.birthDate}
                                </span>
                            </button>
                        ))}
                    </section>
                )}

                {selectedPatient && (
                    <section className="selected-patient">
                        <h2>{selectedPatient.name}</h2>

                        <div className="selected-patient-info">
                            <p>
                                <strong>Gender:</strong> {selectedPatient.gender}
                            </p>
                            <p>
                                <strong>Date of Birth:</strong>{" "}
                                {selectedPatient.birthDate}
                            </p>
                            <p>
                                <strong>Patient ID:</strong> {selectedPatient.id}
                            </p>
                        </div>

                        <MedicalJournal patientId={selectedPatient.id} />
                    </section>
                )}
            </main>
        </>
    );
}
