
import { useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "../../components/navbar/navbar";
import "./doctor_search.css";

const SEARCH_API = "http://localhost:8085";

export default function DoctorSearch() {
    const storedUser = localStorage.getItem("loggedInUser");
    const user = storedUser ? JSON.parse(storedUser) : null;
    const role = (user?.role || user?.userRole || "").toUpperCase();

    const [name, setName] = useState("");
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [patients, setPatients] = useState([]);
    const [encounters, setEncounters] = useState([]);
    const [date, setDate] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [patientLoading, setPatientLoading] = useState(false);
    const [encounterLoading, setEncounterLoading] = useState(false);

    const [condition, setCondition] = useState("");
    const [conditionPatients, setConditionPatients] = useState([]);
    const [conditionLoading, setConditionLoading] = useState(false);
    const [conditionSearched, setConditionSearched] = useState(false);
    const [conditionError, setConditionError] = useState("");

    if (!user) return <Navigate to="/login" replace />;
    if (role !== "DOCTOR" && role !== "STAFF") return <Navigate to="/home" replace />;

    async function searchPatientsByCondition(event) {
        event.preventDefault();
        setConditionError("");
        setConditionPatients([]);
        setConditionSearched(false);
        setConditionLoading(true);

        try {
            const response = await fetch(
                `${SEARCH_API}/api/search/patients/by-condition?condition=${encodeURIComponent(condition)}`
            );

            if (!response.ok) {
                throw new Error("Could not search patients by condition");
            }

            const data = await response.json();
            setConditionPatients(Array.isArray(data) ? data : []);
            setConditionSearched(true);
        } catch (err) {
            setConditionError(err.message);
        } finally {
            setConditionLoading(false);
        }
    }

    async function searchDoctors(event) {
        event.preventDefault();
        setError("");
        setSelectedDoctor(null);
        setPatients([]);
        setEncounters([]);
        setLoading(true);

        try {
            const response = await fetch(
                `${SEARCH_API}/api/search/doctors?name=${encodeURIComponent(name)}`
            );

            if (!response.ok) throw new Error("Could not search for doctors");

            const data = await response.json();
            setDoctors(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message);
            setDoctors([]);
        } finally {
            setLoading(false);
        }
    }

    async function selectDoctor(doctor) {
        setSelectedDoctor(doctor);
        setPatients([]);
        setEncounters([]);
        setError("");
        setPatientLoading(true);

        try {
            const response = await fetch(
                `${SEARCH_API}/api/search/doctors/${doctor.id}/patients`
            );

            if (!response.ok) throw new Error("Could not retrieve this doctor's patients");

            const data = await response.json();
            setPatients(Array.isArray(data) ? data : []);
        } catch (err) {
            setError(err.message);
        } finally {
            setPatientLoading(false);
        }
    }

    async function searchEncounters(event) {
        event.preventDefault();
        if (!selectedDoctor || !date) return;

        setError("");
        setEncounters([]);
        setEncounterLoading(true);

        try {
            const response = await fetch(
                `${SEARCH_API}/api/search/doctors/${selectedDoctor.id}/encounters?date=${encodeURIComponent(date)}`
            );

            if (!response.ok) throw new Error("Could not retrieve encounters");

            const data = await response.json();
            setEncounters(Array.isArray(data) ? data : [data]);
        } catch (err) {
            setError(err.message);
        } finally {
            setEncounterLoading(false);
        }
    }

    function getDoctorName(doctor) {
        return doctor.name ||
            [doctor.firstName, doctor.lastName].filter(Boolean).join(" ") ||
            doctor.username ||
            `Doctor ${doctor.id}`;
    }

    return (
        <>
            <Navbar />

            <main className="doctor-search-container">
                <h1>Search</h1>
                <p>Search patients, doctors and medical encounters.</p>

                <section className="doctor-search-section">
                    <h2>Search patients by medical condition</h2>

                    <form onSubmit={searchPatientsByCondition} className="doctor-search-form">
                        <input
                            type="text"
                            value={condition}
                            onChange={(event) => setCondition(event.target.value)}
                            placeholder="Enter a condition"
                            required
                        />
                        <button type="submit" disabled={conditionLoading}>
                            {conditionLoading ? "Searching..." : "Search patients"}
                        </button>
                    </form>

                    {conditionLoading && <p>Searching patients...</p>}

                    {conditionSearched && !conditionLoading && conditionPatients.length === 0 && (
                        <p>No patients found with this condition.</p>
                    )}

                    {conditionPatients.length > 0 && (
                        <div className="doctor-results">
                            {conditionPatients.map((patient) => (
                                <div className="doctor-result" key={patient.id}>
                                    <div>
                                        <h3>{patient.name}</h3>
                                        <p>Patient ID: {patient.id}</p>
                                        {patient.dateOfBirth && (
                                            <p>Date of birth: {patient.dateOfBirth}</p>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {conditionError && (
                        <p className="doctor-search-error">{conditionError}</p>
                    )}
                </section>

                <section className="doctor-search-section">
                    <h2>Search doctors</h2>

                    <form onSubmit={searchDoctors} className="doctor-search-form">
                        <input
                            type="text"
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder="Enter doctor name"
                        />
                        <button type="submit" disabled={loading}>
                            {loading ? "Searching..." : "Search"}
                        </button>
                    </form>

                    {doctors.length > 0 && (
                        <div className="doctor-results">
                            {doctors.map((doctor) => (
                                <div className="doctor-result" key={doctor.id}>
                                    <div>
                                        <h3>{getDoctorName(doctor)}</h3>
                                        <p>Doctor ID: {doctor.id}</p>
                                    </div>
                                    <button onClick={() => selectDoctor(doctor)}>
                                        View patients
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {!loading && doctors.length === 0 && name.trim() && (
                        <p>No doctors found.</p>
                    )}
                </section>

                {selectedDoctor && (
                    <>
                        <section className="doctor-search-section">
                            <h2>Patients of {getDoctorName(selectedDoctor)}</h2>

                            {patientLoading && <p>Loading patients...</p>}

                            {!patientLoading && patients.length === 0 && (
                                <p>No patients found for this doctor.</p>
                            )}

                            {patients.length > 0 && (
                                <div className="doctor-results">
                                    {patients.map((patient) => (
                                        <div className="doctor-result" key={patient.id}>
                                            <div>
                                                <h3>{patient.name}</h3>
                                                <p>Patient ID: {patient.id}</p>
                                                {patient.dateOfBirth && (
                                                    <p>Date of birth: {patient.dateOfBirth}</p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="doctor-search-section">
                            <h2>Doctor's encounters</h2>

                            <form onSubmit={searchEncounters} className="doctor-search-form">
                                <input
                                    type="date"
                                    value={date}
                                    onChange={(event) => setDate(event.target.value)}
                                    required
                                />
                                <button type="submit" disabled={encounterLoading || !date}>
                                    {encounterLoading ? "Searching..." : "Find encounters"}
                                </button>
                            </form>

                            {!encounterLoading && date && encounters.length === 0 && (
                                <p>No encounters found for this date.</p>
                            )}

                            {encounters.length > 0 && (
                                <div className="doctor-results">
                                    {encounters.map((encounter) => (
                                        <div className="doctor-result" key={encounter.id}>
                                            <div>
                                                <h3>{encounter.reason || "Encounter"}</h3>
                                                <p>Patient ID: {encounter.patientId}</p>
                                                <p>Date: {encounter.encounterDate}</p>
                                                <p>Organization ID: {encounter.organizationId}</p>
                                                <p>Location ID: {encounter.locationId}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </>
                )}

                {error && <p className="doctor-search-error">{error}</p>}
            </main>
        </>
    );
}
