
import { useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "../../components/navbar/navbar";
import MedicalJournal from "../../components/medical_journal/medical_journal";
import "./patient_info.css";

const SEARCH_API = "http://localhost:8085";

export default function PatientInfo() {
    const [searchName, setSearchName] = useState("");
    const [searchGender, setSearchGender] = useState("");
    const [searchBirthDate, setSearchBirthDate] = useState("");
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const storedUser = localStorage.getItem("loggedInUser");

    if (!storedUser) {
        return <Navigate to="/login" replace />;
    }

    const user = JSON.parse(storedUser);
    const role = user.userRole || user.role;

    if (role !== "DOCTOR" && role !== "STAFF") {
        return <Navigate to="/home" replace />;
    }

    async function searchPatients(event) {
        event.preventDefault();

        if (!searchName.trim() && !searchGender && !searchBirthDate) {
            setError("One search filter needed");
            return;
        }

        setLoading(true);
        setError("");
        setSelectedPatient(null);
        setPatients([]);

        try {
            const params = new URLSearchParams();

            if (searchName.trim()) {
                params.append("name", searchName.trim());
            }

            if (searchGender) {
                params.append("gender", searchGender);
            }

            if (searchBirthDate) {
                params.append("birthDate", searchBirthDate);
            }

            const response = await fetch(
                `${SEARCH_API}/api/search/patients?${params.toString()}`
            );

            if (!response.ok) {
                throw new Error("Could not search for patients");
            }

            const data = await response.json();
            setPatients(data);

            if (data.length === 0) {
                setError("No patients found");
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
                    Search for a patient using their name, gender or date of birth
                </p>

                <form className="patient-search-form" onSubmit={searchPatients}>
                    <input
                        type="text"
                        placeholder="Enter patient name"
                        value={searchName}
                        onChange={(event) => setSearchName(event.target.value)}
                    />

                    <select
                        value={searchGender}
                        onChange={(event) => setSearchGender(event.target.value)}
                    >
                        <option value="">All genders</option>
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                    </select>

                    <input
                        type="date"
                        value={searchBirthDate}
                        onChange={(event) => setSearchBirthDate(event.target.value)}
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
                                    {patient.gender} | {patient.dateOfBirth || patient.birthDate}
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
                                {selectedPatient.dateOfBirth || selectedPatient.birthDate}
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
