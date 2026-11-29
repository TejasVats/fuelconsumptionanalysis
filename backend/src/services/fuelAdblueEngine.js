// backend/src/services/fuelAdblueEngine.js
function rollingMedian(values, windowSize = 5) {
    const half = Math.floor(windowSize / 2);
    return values.map((_, idx) => {
        const slice = values
            .slice(Math.max(0, idx - half), Math.min(values.length, idx + half + 1))
            .filter(v => v !== null)
            .sort((a, b) => a - b);

        if (slice.length === 0) return null;
        const mid = Math.floor(slice.length / 2);
        return slice.length % 2 !== 0 ? slice[mid] : (slice[mid - 1] + slice[mid]) / 2;
    });
}

export function analyzeFluidConsumption(points, fieldName, refillThreshold = 5) {
    const rawSeries = points.map(p => p[fieldName]);
    const smoothed = rollingMedian(rawSeries, 5);

    const validSmoothed = smoothed.filter(v => v !== null);
    if (validSmoothed.length < 2) {
        return {
            startLevel: null,
            endLevel: null,
            netChange: 0,
            estimatedConsumed: 0,
            totalRefilled: 0,
            refillEvents: [],
            smoothedSeries: smoothed,
        };
    }

    let estimatedConsumed = 0;
    let totalRefilled = 0;
    const refillEvents = [];

    let prevVal = validSmoothed[0];
    for (let i = 1; i < smoothed.length; i++) {
        const currVal = smoothed[i];
        if (currVal === null) continue;

        const delta = currVal - prevVal;
        if (delta < 0) {
            estimatedConsumed += Math.abs(delta);
        } else if (delta >= refillThreshold) {
            totalRefilled += delta;
            refillEvents.push({
                timestamp: points[i].timestamp,
                addedLitres: Number(delta.toFixed(2)),
                levelAfter: Number(currVal.toFixed(2)),
            });
        }
        prevVal = currVal;
    }

    const startLevel = validSmoothed[0];
    const endLevel = validSmoothed[validSmoothed.length - 1];

    return {
        startLevel: Number(startLevel.toFixed(2)),
        endLevel: Number(endLevel.toFixed(2)),
        netChange: Number((endLevel - startLevel).toFixed(2)),
        estimatedConsumed: Number(estimatedConsumed.toFixed(2)),
        totalRefilled: Number(totalRefilled.toFixed(2)),
        refillEvents,
        smoothedSeries: smoothed,
    };
}