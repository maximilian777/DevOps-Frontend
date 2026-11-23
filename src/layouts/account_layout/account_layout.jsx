import "./account_layout.css";

export default function AccountLayout({ title, children }) {
    return (
        <div className="account-page">
            <div className="account-container">
                <h1 className="account-title">{title}</h1>
                {children}
            </div>
        </div>
    );
}
