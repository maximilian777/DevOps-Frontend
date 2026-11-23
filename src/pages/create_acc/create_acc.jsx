import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import AccountLayout from "../../layouts/account_layout/account_layout";
import {
    getOrganizations,
    getLocations,
    createPatientAccount,
    registerPractitioner
} from "../services/user_service";

export default function CreateAccount() {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState("PATIENT");

    const [patientName, setPatientName] = useState("");
    const [gender, setGender] = useState("male");
    const [birthDate, setBirthDate] = useState("");

    const [practitionerName, setPractitionerName] = useState("");

    const [organizations, setOrganizations] = useState([]);
    const [locations, setLocations] = useState([]);
    const [selectedOrganization, setSelectedOrganization] = useState("");
    const [selectedLocation, setSelectedLocation] = useState("");

    const [message, setMessage] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    useEffect(() => {
        if (role === "PATIENT") {
            return;
        }

        const controller = new AbortController();

        async function loadOrganizationAndLocationData() {
            try {
                const organizationData = await getOrganizations(controller.signal);
                const locationData = await getLocations(controller.signal);

                setOrganizations(organizationData);
                setLocations(locationData);
            }
            catch (error) {
                if (error.name !== "AbortError") {
                    console.error(error);
                    setMessage("Could not load organizations and locations.");
                }
            }
        }

        loadOrganizationAndLocationData();

        return () => controller.abort();
    }, [role]);

    function handleRoleChange(newRole) {
        setRole(newRole);

        setPatientName("");
        setGender("male");
        setBirthDate("");

        setPractitionerName("");

        setSelectedOrganization("");
        setSelectedLocation("");

        setMessage("");
        setIsSuccess(false);
    }

    async function handleCreateAccount() {
        setMessage("");
        setIsSuccess(false);

        if (!username.trim() || !password || !confirmPassword) {
            setMessage("Please fill in all account fields.");
            return;
        }

        if (password !== confirmPassword) {
            setMessage("Passwords do not match.");
            return;
        }

        let accountData;

        if (role === "PATIENT") {
            if (!patientName.trim() || !gender || !birthDate) {
                setMessage("Please provide all patient information.");
                return;
            }

            accountData = {
                username: username.trim(),
                password: password,
                patientName: patientName.trim(),
                gender: gender,
                birthDate: birthDate
            };
        }
        else {
            if (!practitionerName.trim()) {
                setMessage("Please enter your full name.");
                return;
            }

            if (!selectedOrganization || !selectedLocation) {
                setMessage("Please select an organization and location.");
                return;
            }

            accountData = {
                username: username.trim(),
                password: password,
                userRole: role,
                practitionerName: practitionerName.trim(),
                organizationId: Number(selectedOrganization),
                locationId: Number(selectedLocation)
            };
        }

        setIsLoading(true);

        try {
            let responseText;

            if (role === "PATIENT") {
                responseText = await createPatientAccount(accountData);
            }
            else {
                responseText = await registerPractitioner(accountData);
            }

            setIsSuccess(true);
            setMessage(responseText || "Account created successfully!");

            setUsername("");
            setPassword("");
            setConfirmPassword("");
            setConfirmPassword("");

            setPatientName("");
            setGender("male");
            setBirthDate("");

            setPractitionerName("");

            setSelectedOrganization("");
            setSelectedLocation("");
        }
        catch (error) {
            console.error("Error creating account:", error);

            if (error.message === "Failed to fetch") {
                setMessage("Could not connect to the backend. Make sure the backend is running.");
            }
            else {
                setMessage(error.message);
            }
        }
        finally {
            setIsLoading(false);
        }
    }

    return (
        <AccountLayout title="Create an Account!">
            <input
                type="text"
                placeholder="Username"
                autoComplete="username"
                value={username}
                onChange={(event) => setUsername(event.target.value)}
            />

            <input
                type="password"
                placeholder="Password"
                autoComplete="new-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
            />

            <input
                type="password"
                placeholder="Confirm password"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
            />

            <select
                value={role}
                onChange={(event) => handleRoleChange(event.target.value)}
            >
                <option value="PATIENT">Patient</option>
                <option value="DOCTOR">Doctor</option>
                <option value="STAFF">Staff</option>
            </select>

            {role === "PATIENT" && (
                <div className="patient-registration">
                    <h3>Patient information</h3>

                    <input
                        type="text"
                        placeholder="Full name"
                        value={patientName}
                        onChange={(event) => setPatientName(event.target.value)}
                    />

                    <select
                        value={gender}
                        onChange={(event) => setGender(event.target.value)}
                    >
                        <option value="male">Male</option>
                        <option value="female">Female</option>
                    </select>

                    <label>Date of birth</label>

                    <input
                        type="date"
                        value={birthDate}
                        onChange={(event) => setBirthDate(event.target.value)}
                    />
                </div>
            )}

            {role !== "PATIENT" && (
                <div className="practitioner-registration">
                    <h3>
                        {role === "DOCTOR" ? "Doctor registration" : "Staff registration"}
                    </h3>

                    <input
                        type="text"
                        placeholder="Full name"
                        value={practitionerName}
                        onChange={(event) => setPractitionerName(event.target.value)}
                    />

                    <div className="organization-selection">
                        <h4>Organization</h4>

                        <select
                            value={selectedOrganization}
                            onChange={(event) => setSelectedOrganization(event.target.value)}
                        >
                            <option value="">Select organization</option>

                            {organizations.map((organization) => (
                                <option key={organization.id} value={organization.id}>
                                    {organization.name}
                                </option>
                            ))}
                        </select>

                        {organizations.length === 0 && (
                            <p>No organizations available.</p>
                        )}
                    </div>

                    <div className="location-selection">
                        <h4>Location</h4>

                        <select
                            value={selectedLocation}
                            onChange={(event) => setSelectedLocation(event.target.value)}
                        >
                            <option value="">Select location</option>

                            {locations.map((location) => (
                                <option key={location.id} value={location.id}>
                                    {location.name}
                                </option>
                            ))}
                        </select>

                        {locations.length === 0 && (
                            <p>No locations available.</p>
                        )}
                    </div>
                </div>
            )}

            <button
                type="button"
                onClick={handleCreateAccount}
                disabled={isLoading}
            >
                {isLoading ? "Creating account..." : "Create Account"}
            </button>

            {message && (
                <p
                    role="status"
                    style={{
                        color: isSuccess ? "green" : "crimson"
                    }}
                >
                    {message}
                </p>
            )}

            <Link to="/login">
                Already have an account? Log in
            </Link>
        </AccountLayout>
    );
}
