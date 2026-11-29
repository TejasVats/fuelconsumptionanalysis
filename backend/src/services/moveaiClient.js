// backend/src/services/moveaiClient.js
export async function fetchRawTelemetry() {
    const apiUrl = process.env.MOVEAI_API_URL || 'https://portal.moveai.in/gps-test/test';
    const apiKey = process.env.MOVEAI_API_KEY?.trim();

    if (!apiKey) {
        throw new Error('MOVEAI_API_KEY is missing in environment variables.');
    }

    const response = await fetch(apiUrl, {
        method: 'GET',
        headers: {
            Accept: 'application/json',
            'api-key': apiKey,
        },
    });

    if (!response.ok) {
        throw new Error(`MoveAI upstream error: ${response.status} ${response.statusText}`);
    }

    return response.json();
}