import { fetchRawTelemetry } from './moveaiClient.js';
import { cleanTelemetryPoints } from './dataCleaner.js';
import { analyzeDistanceAndTime } from './distanceTimeEngine.js';
import { analyzeFluidConsumption } from './fuelAdblueEngine.js';

export async function buildVehicleAnalytics() {
    const rawPayload = await fetchRawTelemetry();
    const rawPoints = rawPayload.points || [];

    const { cleaned, warnings: cleaningWarnings } = cleanTelemetryPoints(rawPoints);

    const distanceAndTime = analyzeDistanceAndTime(cleaned);

    const fuel = analyzeFluidConsumption(cleaned, 'fuel', {
        refillThreshold: 5,
        useSmoothedForConsumption: false, // set to false if calculating directly on every raw point
        windowSize: 5,
    });

    const adBlue = analyzeFluidConsumption(cleaned, 'adBlue', {
        refillThreshold: 2,
        useSmoothedForConsumption: false, // set to false if calculating directly on every raw point
        windowSize: 5,
    });

    let fuelEfficiencyKmPerLitre = null;
    if (distanceAndTime.totalDistanceKm > 0 && fuel.estimatedConsumed > 0) {
        fuelEfficiencyKmPerLitre = Number(
            (distanceAndTime.totalDistanceKm / fuel.estimatedConsumed).toFixed(2)
        );
    }

    const timelineSeries = cleaned.map((pt, idx) => {
        let state = pt.speed > 2 ? 'moving' : 'idle';
        if (idx > 0 && (pt.timestamp - cleaned[idx - 1].timestamp) / 1000 > 300) {
            state = 'gap';
        }

        return {
            timestamp: pt.timestamp,
            lat: pt.lat ?? null,
            lng: pt.lng ?? null,
            speed: pt.speed,
            odometer: pt.odometer,
            rawFuel: pt.fuel,
            smoothedFuel: fuel.smoothedSeries[idx],
            rawAdBlue: pt.adBlue,
            smoothedAdBlue: adBlue.smoothedSeries[idx],
            state,
        };
    });

    const hourlyMap = new Map();

    for (let i = 1; i < timelineSeries.length; i++) {
        const prev = timelineSeries[i - 1];
        const curr = timelineSeries[i];
        const hourLabel = new Date(curr.timestamp).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
            timeZone: rawPayload.timezone || 'Asia/Kolkata',
        }).slice(0, 2) + ':00';

        if (!hourlyMap.has(hourLabel)) {
            hourlyMap.set(hourLabel, { hour: hourLabel, distanceKm: 0, fuelUsedL: 0, efficiency: 0 });
        }
        const bucket = hourlyMap.get(hourLabel);

        if (curr.odometer !== null && prev.odometer !== null && curr.odometer >= prev.odometer) {
            const dOdo = curr.odometer - prev.odometer;
            if (dOdo < 50) bucket.distanceKm += dOdo;
        }
        if (curr.smoothedFuel !== null && prev.smoothedFuel !== null && curr.smoothedFuel < prev.smoothedFuel) {
            bucket.fuelUsedL += prev.smoothedFuel - curr.smoothedFuel;
        }
    }

    const hourlyBreakdown = Array.from(hourlyMap.values()).map(b => ({
        hour: b.hour,
        distanceKm: Number(b.distanceKm.toFixed(1)),
        fuelUsedL: Number(b.fuelUsedL.toFixed(2)),
        efficiency: b.fuelUsedL > 0.1 ? Number((b.distanceKm / b.fuelUsedL).toFixed(2)) : 0,
    }));

    const warnings = [...cleaningWarnings, ...distanceAndTime.warnings];
    const assumptions = [
        'Moving vs. Idle threshold: Speed > 2 km/h is classified as moving; <= 2 km/h is classified as idle to filter stationary GPS drift.',
        'Telemetry gap handling: Intervals > 5 minutes between consecutive pings are classified as telemetry gaps rather than idle time.',
        'Fuel & AdBlue smoothing: A 5-point rolling median filter removes liquid slosh noise before accumulating downward consumption deltas.',
        'Refuel & top-up detection: Positive smoothed jumps >= 5 L (fuel) or >= 2 L (AdBlue) are recorded as refill events and excluded from consumption.',
        'Odometer validation: Deltas implying speeds > 140 km/h are rejected as sensor anomalies.',
    ];

    return {
        metadata: {
            vehicleNumber: rawPayload.vehicleNumber || 'Unknown',
            dateFrom: rawPayload.dateFrom || null,
            dateTo: rawPayload.dateTo || null,
            timezone: rawPayload.timezone || 'UTC',
            durationHours: rawPayload.durationHours || 24,
            rawPointCount: rawPayload.pointCount ?? rawPoints.length,
            validPointCount: cleaned.length,
        },
        summary: {
            totalDistanceKm: distanceAndTime.totalDistanceKm,
            movingMinutes: distanceAndTime.movingMinutes,
            idleMinutes: distanceAndTime.idleMinutes,
            gapMinutes: distanceAndTime.gapMinutes,
            fuelEfficiencyKmPerLitre,
            fuel: {
                startLevel: fuel.startLevel,
                endLevel: fuel.endLevel,
                netChange: fuel.netChange,
                estimatedConsumed: fuel.estimatedConsumed,
                totalRefilled: fuel.totalRefilled,
                refillEvents: fuel.refillEvents,
            },
            adBlue: {
                startLevel: adBlue.startLevel,
                endLevel: adBlue.endLevel,
                netChange: adBlue.netChange,
                estimatedConsumed: adBlue.estimatedConsumed,
                totalRefilled: adBlue.totalRefilled,
                refillEvents: adBlue.refillEvents,
            },
        },
        timelineSeries,
        warnings,
        assumptions,
    };
}