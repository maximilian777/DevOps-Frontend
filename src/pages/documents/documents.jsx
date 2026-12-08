
import { useState } from "react";
import { Navigate } from "react-router-dom";
import Navbar from "../../components/navbar/navbar";
import ImageEditor from "../../components/image_editor/image_editor";
import "./documents.css";

const DOCUMENT_API = "http://localhost:8084";
const SEARCH_API = "http://localhost:8085";

export default function Documents() {
    const storedUser = localStorage.getItem("loggedInUser");

    if (!storedUser) {
        return <Navigate to="/login" replace />;
    }

    const user = JSON.parse(storedUser);
    const role = (user.userRole || user.role || "").toUpperCase();

    if (role !== "DOCTOR" && role !== "STAFF") {
        return <Navigate to="/home" replace />;
    }

    const [searchName, setSearchName] = useState("");
    const [patients, setPatients] = useState([]);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [documents, setDocuments] = useState([]);
    const [selectedFile, setSelectedFile] = useState(null);
    const [selectedDocument, setSelectedDocument] = useState(null);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    async function searchPatients(event) {
        event.preventDefault();

        if (!searchName.trim()) {
            setError("Please enter a patient name");
            return;
        }

        setLoading(true);
        setError("");
        setSuccess("");
        setSelectedPatient(null);
        setSelectedDocument(null);
        setDocuments([]);
        setPatients([]);

        try {
            const response = await fetch(
                `${SEARCH_API}/api/search/patients?name=${encodeURIComponent(searchName)}`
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

    async function selectPatient(patient) {
        setSelectedPatient(patient);
        setDocuments([]);
        setSelectedFile(null);
        setSelectedDocument(null);
        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const response = await fetch(
                `${DOCUMENT_API}/api/patients/${patient.id}/documents`
            );

            if (!response.ok) {
                throw new Error("Could not retrieve patient documents");
            }

            const data = await response.json();
            setDocuments(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }

    async function refreshDocuments() {
        if (!selectedPatient) return;

        const response = await fetch(
            `${DOCUMENT_API}/api/patients/${selectedPatient.id}/documents`
        );

        if (!response.ok) {
            throw new Error("Edited image was saved but the document list could not be refreshed");
        }

        const data = await response.json();
        setDocuments(data);
        setSelectedDocument(null);
        setSuccess("Edited image saved successfully");
    }

    async function uploadDocument(event) {
        event.preventDefault();

        if (!selectedPatient) {
            setError("Select a patient first");
            return;
        }

        if (!selectedFile) {
            setError("Select an image to upload");
            return;
        }

        if (!["image/jpeg", "image/png", "image/webp"].includes(selectedFile.type)) {
            setError("Only JPEG, PNG and WebP images are supported");
            return;
        }

        if (selectedFile.size > 10 * 1024 * 1024) {
            setError("Maximum image size is 10 MB");
            return;
        }

        if (!user.userId) {
            setError("Could not identify the logged in user");
            return;
        }

        setUploading(true);
        setError("");
        setSuccess("");

        try {
            const response = await fetch(
                `${DOCUMENT_API}/api/documents?patientId=${selectedPatient.id}&uploadedByUserId=${user.userId}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": selectedFile.type,
                        "X-File-Name": encodeURIComponent(selectedFile.name)
                    },
                    body: selectedFile
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Could not upload image");
            }

            setSelectedFile(null);

            const fileInput = document.getElementById("document-file");
            if (fileInput) {
                fileInput.value = "";
            }

            await refreshDocuments();
            setSuccess("Image uploaded successfully");
        } catch (err) {
            setError(err.message);
        } finally {
            setUploading(false);
        }
    }

    return (
        <>
            <Navbar />

            <main className="documents-container">
                <h1>Patient Documents</h1>

                <p className="documents-description">
                    Search for a patient to view and manage their images and documents
                </p>

                <form className="document-search-form" onSubmit={searchPatients}>
                    <input
                        type="text"
                        placeholder="Enter patient name"
                        value={searchName}
                        onChange={(event) => setSearchName(event.target.value)}
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Loading..." : "Search"}
                    </button>
                </form>

                {error && <p className="documents-error">{error}</p>}
                {success && <p className="documents-success">{success}</p>}

                {patients.length > 0 && (
                    <section className="document-patient-results">
                        <h2>Search Results</h2>

                        {patients.map((patient) => (
                            <button
                                type="button"
                                key={patient.id}
                                className={`document-patient-result ${
                                    selectedPatient?.id === patient.id ? "selected" : ""
                                }`}
                                onClick={() => selectPatient(patient)}
                            >
                                <span>{patient.name}</span>
                                <span className="document-patient-info">
                                    Patient ID: {patient.id}
                                </span>
                            </button>
                        ))}
                    </section>
                )}

                {selectedPatient && (
                    <section className="patient-documents">
                        <h2>{selectedPatient.name}</h2>

                        <p className="documents-patient-id">
                            Patient ID: {selectedPatient.id}
                        </p>

                        <form className="document-upload-form" onSubmit={uploadDocument}>
                            <h3>Upload a new image</h3>

                            <input
                                id="document-file"
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                onChange={(event) => setSelectedFile(event.target.files[0] || null)}
                            />

                            <button type="submit" disabled={uploading || loading}>
                                {uploading ? "Uploading..." : "Upload Image"}
                            </button>

                            <p>Supported formats are JPEG, PNG and WebP with a maximum size of 10 MB</p>
                        </form>

                        {loading && <p>Loading documents...</p>}

                        {!loading && documents.length === 0 && (
                            <p>No documents have been uploaded for this patient yet</p>
                        )}

                        <div className="document-grid">
                            {documents.map((document) => (
                                <article className="document-card" key={document.id}>
                                    <img
                                        src={`${DOCUMENT_API}/api/documents/${document.id}`}
                                        alt={document.file_name}
                                    />

                                    <div className="document-card-info">
                                        <h3>{document.file_name}</h3>
                                        <p>Document ID: {document.id}</p>

                                        {document.original_document_id && (
                                            <p>
                                                Edited version of document {document.original_document_id}
                                            </p>
                                        )}

                                        {!document.original_document_id && (
                                            <p>Original image</p>
                                        )}

                                        <button
                                            type="button"
                                            className="document-edit-button"
                                            onClick={() => {
                                                setSelectedDocument(document);
                                                setError("");
                                                setSuccess("");
                                            }}
                                        >
                                            Edit image
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>

                        {selectedDocument && (
                            <ImageEditor
                                document={selectedDocument}
                                uploadedByUserId={user.userId}
                                onSaved={refreshDocuments}
                                onClose={() => setSelectedDocument(null)}
                            />
                        )}
                    </section>
                )}
            </main>
        </>
    );
}
