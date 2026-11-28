import api from "@/lib/axios";

export const updateRecipientProfile = async (data) => {
    const isFormData = data instanceof FormData;

    const response = await api.patch("recipient/profile", data, {
        timeout: isFormData ? 60000 : undefined,
    });

    return response.data;
};

export const sendPhoneVerificationCode = async () => {
    const response = await api.post("recipient/phone/send-code");

    return response.data;
};

export const verifyPhoneVerificationCode = async (code) => {
    const response = await api.post("recipient/phone/verify-code", { code });

    return response.data;
};
