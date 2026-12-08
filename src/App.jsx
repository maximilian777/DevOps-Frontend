import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import Login from "./pages/login/login";
import CreateAccount from "./pages/create_acc/create_acc";
import Home from "./pages/home/home";
import Profile from "./pages/profile/profile";
import PatientInfo from "./pages/patient_info/patient_info";
import Messages from "./pages/messages/messages";
import Documents from "./pages/documents/documents";
import DoctorSearch from "./pages/doctor_search/doctor_search";

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/login" replace />} />
                <Route path="/login" element={<Login />} />
                <Route path="/create_acc" element={<CreateAccount />} />
                <Route path="/home" element={<Home />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/patients" element={<PatientInfo />} />
                <Route path="/messages" element={<Messages />} />
                <Route path="/documents" element={<Documents />} />
                <Route path="/doctor-search" element={<DoctorSearch />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;
