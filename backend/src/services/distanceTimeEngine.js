// backend/src/services/distanceTimeEngine.js
const SPEED_MOVING_THRESHOLD_KMH = 2;
const GAP_THRESHOLD_SECONDS = 300; // 5 minutes
const MAX_PLAUSIBLE_SPEED_KMH = 140;

export function analyzeDistanceAndTime(points) {
    let totalDistanceKm = 0;
    let movingSeconds = 0;
    let idleSeconds = 0;
    let gapSeconds = 0;
    let odoAnomalies = 0;
    const warnings = [];

    let lastValidOdo = points.find(p => p.odometer !== null)?.odometer ?? null;

    for (let i = 1; i < points.length; i++) {
        const prev = points[i - 1];
        const curr = points[i];
        const dtSeconds = (curr.timestamp - prev.timestamp) / 1000;

        if (dtSeconds > GAP_THRESHOLD_SECONDS) {
            gapSeconds += dtSeconds;
        } else if (curr.speed > SPEED_MOVING_THRESHOLD_KMH) {
            movingSeconds += dtSeconds;
        } else {
            idleSeconds += dtSeconds;
        }

        if (curr.odometer !== null && lastValidOdo !== null) {
            const deltaOdo = curr.odometer - lastValidOdo;
            const hoursElapsed = Math.max(dtSeconds / 3600, 1 / 3600);
            const impliedSpeed = deltaOdo / hoursElapsed;

            if (deltaOdo >= 0 && impliedSpeed <= MAX_PLAUSIBLE_SPEED_KMH) {
                totalDistanceKm += deltaOdo;
                lastValidOdo = curr.odometer;
            } else if (deltaOdo !== 0) {
                odoAnomalies++;
            }
        }
    }

    if (odoAnomalies > 0) {
        warnings.push(`Excluded ${odoAnomalies} implausible odometer jumps.`);
    }
    if (gapSeconds > 0) {
        warnings.push(`Excluded ${(gapSeconds / 60).toFixed(1)} mins of telemetry gaps from idle/moving totals.`);
    }

    return {
        totalDistanceKm: Number(totalDistanceKm.toFixed(2)),
        movingMinutes: Math.round(movingSeconds / 60),
        idleMinutes: Math.round(idleSeconds / 60),
        gapMinutes: Math.round(gapSeconds / 60),
        warnings,
    };
}   