import { useEffect, useState, useRef } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { RecipientMe } from "@/services/authService";

function getCachedRecipient() {
    try {
        return JSON.parse(localStorage.getItem("recipient") || "{}");
    } catch {
        return {};
    }
}

const AuthProtector = () => {
    const [invalid, setInvalid] = useState(false);
    const hasToken = !!localStorage.getItem("recipient_token");
    const validatingRef = useRef(false);

    const validateAuth = async () => {
        if (validatingRef.current) return true;
        validatingRef.current = true;

        const token = localStorage.getItem("recipient_token");
        if (!token) {
            validatingRef.current = false;
            return false;
        }

        try {
            const data = await RecipientMe();
            const nextRecipient = {
                ...getCachedRecipient(),
                ...(data.data || {}),
            };

            localStorage.setItem("recipient", JSON.stringify(nextRecipient));
            window.dispatchEvent(
                new CustomEvent("recipient-profile-updated", { detail: nextRecipient }),
            );

            return true;
        } catch (error) {
            if (error.response?.status === 401) {
                localStorage.removeItem("recipient_token");
                localStorage.removeItem("recipient");
                return false;
            }
            return true;
        } finally {
            validatingRef.current = false;
        }
    };

    useEffect(() => {
        validateAuth().then((valid) => {
            if (!valid) {
                setInvalid(true);
            }
        });

        const handlePageShow = (event) => {
            if (event.persisted) {
                validateAuth().then((valid) => {
                    if (!valid) {
                        setInvalid(true);
                    }
                });
            }
        };

        window.addEventListener("pageshow", handlePageShow);
        return () => window.removeEventListener("pageshow", handlePageShow);
    }, []);

    if (!hasToken || invalid) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};

export default AuthProtector;
