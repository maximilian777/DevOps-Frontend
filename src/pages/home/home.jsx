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
                        <Link to="/patients" className="home-card">
                            <h2>Patients</h2>
                            <p>View and manage patient information andpatient records.</p>
                        </Link>
                    )}

                    <Link to="/messages" className="home-card">
                        <h2>Messages</h2>
                        <p>Send messages</p>
                    </Link>
                </section>
            </main>
        </>
    );
}
