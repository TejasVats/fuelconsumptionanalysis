function toValidPositiveNumber(val) {
    if (val === null || val === undefined || val === '') return null;
    const num = typeof val === 'number' ? val : Number(val);
    return Number.isFinite(num) && num > 0 ? num : null;
}

function toValidNonNegativeNumber(val, fallback = 0) {
    if (val === null || val === undefined || val === '') return fallback;
    const num = typeof val === 'number' ? val : Number(val);
    return Number.isFinite(num) && num >= 0 ? num : fallback;
}

export function cleanTelemetryPoints(rawPoints = []) {
    const warnings = [];
    if (!Array.isArray(rawPoints) || rawPoints.length === 0) {
        return { cleaned: [], warnings: ['No telemetry points received.'] };
    }

    const sorted = [...rawPoints]
        .filter(pt => pt && Number.isFinite(Number(pt.timestamp)) && Number(pt.timestamp) > 0)
        .sort((a, b) => Number(a.timestamp) - Number(b.timestamp));

    const cleaned = [];
    const seenTimestamps = new Set();
    let duplicateCount = 0;
    let fuelDropouts = 0;
    let adBlueDropouts = 0;
    let odoDropouts = 0;

    for (const pt of sorted) {
        const ts = Number(pt.timestamp);
        if (seenTimestamps.has(ts)) {
            duplicateCount++;
            continue;
        }
        seenTimestamps.add(ts);

        const sanitizedFuel = toValidPositiveNumber(pt.fuel);
        if (sanitizedFuel === null) fuelDropouts++;

        const sanitizedAdBlue = toValidPositiveNumber(pt.adBlue);
        if (sanitizedAdBlue === null) adBlueDropouts++;

        const sanitizedOdo = toValidPositiveNumber(pt.odometer);
        if (sanitizedOdo === null) odoDropouts++;

        const sanitizedSpeed = toValidNonNegativeNumber(pt.speed, 0);

        cleaned.push({
            ...pt,
            timestamp: ts,
            fuel: sanitizedFuel,
            adBlue: sanitizedAdBlue,
            speed: sanitizedSpeed,
            odometer: sanitizedOdo,
        });
    }

    if (duplicateCount > 0) warnings.push(`Removed ${duplicateCount} duplicate timestamp records.`);
    if (fuelDropouts > 0) warnings.push(`Sanitized ${fuelDropouts} missing/non-positive fuel readings.`);
    if (adBlueDropouts > 0) warnings.push(`Sanitized ${adBlueDropouts} missing/non-positive AdBlue readings.`);
    if (odoDropouts > 0) warnings.push(`Sanitized ${odoDropouts} missing/non-positive odometer readings.`);

    return { cleaned, warnings };
}