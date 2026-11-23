
import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "../../components/navbar/navbar";
import MedicalJournal from "../../components/medical_journal/medical_journal";
import { getPatient } from "../services/patient_service";
import "./profile.css";

export default function Profile() {
    const storedUser = localStorage.getItem("loggedInUser");
    const user = storedUser ? JSON.parse(storedUser) : null;
    const patientId = user ? user.patientId : null;

    const [patient, setPatient] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        async function fetchPatient() {
            if (!patientId) {
                if (user) {
                    setError("No patient ID found for this account.");
                }

                setLoading(false);
                return;
            }

            try {
                const data = await getPatient(patientId);
                setPatient(data);
            }
            catch (err) {
                setError(err.message);
            }
            finally {
                setLoading(false);
            }
        }

        fetchPatient();
    }, [patientId]);

    if (!storedUser) {
        return <Navigate to="/login" replace />;
    }

    return (
        <>
            <Navbar />

            <main className="profile-container">
                <h1>My Profile</h1>

                {loading && <p>Loading your information...</p>}

                {error && <p className="profile-error">{error}</p>}

                {patient && (
                    <>
                        <section className="profile-card">
                            <h2>Personal Information</h2>

                            <div className="profile-field">
                                <span>Name</span>
                                <p>{patient.name}</p>
                            </div>

                            <div className="profile-field">
                                <span>Gender</span>
                                <p>{patient.gender}</p>
                            </div>

                            <div className="profile-field">
                                <span>Date of Birth</span>
                                <p>{patient.birthDate}</p>
                            </div>
                        </section>

                        <MedicalJournal patientId={patient.id} />
                    </>
                )}
            </main>
        </>
    );
}
