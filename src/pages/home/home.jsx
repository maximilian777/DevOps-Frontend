import { Navigate, Link } from "react-router-dom";
import Navbar from "../../components/navbar/navbar";
import "./home.css";

export default function Home() {
    const storedUser = localStorage.getItem("loggedInUser");

    if (!storedUser) {
        return <Navigate to="/login" replace />;
    }

    const user = JSON.parse(storedUser);
    const role = (user.role || user.userRole || "").toUpperCase();

    const isPatient = role === "PATIENT";
    const isDoctor = role === "DOCTOR";
    const isStaff = role === "STAFF";

    return (
        <>
            <Navbar />

            <main className="home-container">
                <section className="home-welcome">
                    <h1>Welcome {user.username}</h1>
                </section>

                <section className="home-actions">
                    {isPatient && (
                        <Link to="/profile" className="home-card">
                            <h2>My Profile</h2>
                            <p>View your journal</p>
                        </Link>
                    )}

                    {(isDoctor || isStaff) && (
                        <>
                            <Link to="/patients" className="home-card">
                                <h2>Patient search</h2>
                                <p>Search for patients</p>
                            </Link>

                            <Link to="/documents" className="home-card">
                                <h2>Documents</h2>
                                <p>Search and edit documents</p>
                            </Link>

                            <Link to="/doctor-search" className="home-card">
                                <h2>Doctor Search</h2>
                                <p>Search for doctors and conditions</p>
                            </Link>
                        </>
                    )}

                    <Link to="/messages" className="home-card">
                        <h2>Messages</h2>
                        <p>View messages from patients</p>
                    </Link>
                </section>
            </main>
        </>
    );
}
