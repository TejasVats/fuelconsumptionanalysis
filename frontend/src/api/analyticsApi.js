export async function fetchVehicleAnalytics() {
    const baseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    const res = await fetch(`${baseUrl}/api/analytics`);
    if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.details || `HTTP ${res.status}`);
    }
    return res.json();
}