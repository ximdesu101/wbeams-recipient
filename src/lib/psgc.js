const cache = new Map();

const load = (file) => {
    if (!cache.has(file)) {
        const request = fetch(`${import.meta.env.BASE_URL}psgc/${file}`).then(
            (response) => {
                if (!response.ok) {
                    throw new Error(`Unable to load ${file}`);
                }
                return response.json();
            },
        );
        cache.set(file, request);
        request.catch(() => cache.delete(file));
    }
    return cache.get(file);
};

export const getRegions = () => load("regions.json");
export const getProvinces = () => load("provinces.json");
export const getCities = () => load("cities.json");
export const getBarangays = () => load("barangays.json");

export function formatAddress(address) {
    if (!address) return "";
    const parts = [
        address.street,
        address.barangay?.name,
        address.city_municipality?.name,
        address.province?.name,
        address.region?.name,
    ].filter(Boolean);
    return parts.join(", ");
}

export const emptyAddress = () => ({
    region: null,
    province: null,
    city_municipality: null,
    barangay: null,
    street: "",
});
