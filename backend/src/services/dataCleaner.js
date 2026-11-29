export function cleanTelemetryPoints(rawPoints = []) {
    const warnings = [];
    if (!Array.isArray(rawPoints) || rawPoints.length === 0) {
        return { cleaned: [], warnings: ['No telemetry points received.'] };
    }

    const sorted = [...rawPoints].sort((a, b) => a.timestamp - b.timestamp);

    const cleaned = [];
    const seenTimestamps = new Set();
    let duplicateCount = 0;
    let fuelDropouts = 0;

    for (const pt of sorted) {
        if (!pt.timestamp || seenTimestamps.has(pt.timestamp)) {
            duplicateCount++;
            continue;
        }
        seenTimestamps.add(pt.timestamp);

        const sanitizedFuel = typeof pt.fuel === 'number' && pt.fuel > 0 ? pt.fuel : null;
        if (pt.fuel === 0) fuelDropouts++;

        const sanitizedAdBlue = typeof pt.adBlue === 'number' && pt.adBlue > 0 ? pt.adBlue : null;
        const sanitizedSpeed = typeof pt.speed === 'number' && pt.speed >= 0 ? pt.speed : 0;
        const sanitizedOdo = typeof pt.odometer === 'number' && pt.odometer > 0 ? pt.odometer : null;

        cleaned.push({
            ...pt,
            fuel: sanitizedFuel,
            adBlue: sanitizedAdBlue,
            speed: sanitizedSpeed,
            odometer: sanitizedOdo,
        });
    }

    if (duplicateCount > 0) warnings.push(`Removed ${duplicateCount} duplicate timestamp records.`);
    if (fuelDropouts > 0) warnings.push(`Ignored ${fuelDropouts} zero-value fuel sensor dropouts.`);

    return { cleaned, warnings };
}