function rollingMedian(values, windowSize = 5) {
    const half = Math.floor(windowSize / 2);
    return values.map((_, idx) => {
        const slice = values
            .slice(Math.max(0, idx - half), Math.min(values.length, idx + half + 1))
            .filter(v => v !== null && v !== undefined && Number.isFinite(v))
            .sort((a, b) => a - b);

        if (slice.length === 0) return null;
        const mid = Math.floor(slice.length / 2);
        return slice.length % 2 !== 0 ? slice[mid] : (slice[mid - 1] + slice[mid]) / 2;
    });
}

export function analyzeFluidConsumption(
    points,
    fieldName,
    { refillThreshold = 5, windowSize = 5 } = {}
) {
    const timestamps = points.map(p => p.timestamp);
    const rawSeries = points.map(p => {
        const val = p[fieldName];
        return typeof val === 'number' && Number.isFinite(val) ? val : null;
    });

    const validIndices = [];
    rawSeries.forEach((v, idx) => {
        if (v !== null) validIndices.push(idx);
    });

    const fullSmoothed = rollingMedian(rawSeries, windowSize);

    if (validIndices.length < 2) {
        const onlyVal = validIndices.length === 1 ? rawSeries[validIndices[0]] : null;
        return {
            startLevel: onlyVal !== null ? Number(onlyVal.toFixed(2)) : null,
            endLevel: onlyVal !== null ? Number(onlyVal.toFixed(2)) : null,
            netChange: 0,
            estimatedConsumed: 0,
            totalRefilled: 0,
            refillEvents: [],
            smoothedSeries: fullSmoothed,
        };
    }

    let totalRefilled = 0;
    const refillEvents = [];
    const refillBreakPoints = new Set();

    for (let k = 1; k < validIndices.length; k++) {
        const prevIdx = validIndices[k - 1];
        const currIdx = validIndices[k];
        const delta = rawSeries[currIdx] - rawSeries[prevIdx];

        if (delta >= refillThreshold) {
            totalRefilled += delta;
            refillBreakPoints.add(currIdx);
            refillEvents.push({
                timestamp: timestamps[currIdx],
                addedLitres: Number(delta.toFixed(2)),
                levelAfter: Number(rawSeries[currIdx].toFixed(2)),
            });
        }
    }


    let estimatedConsumed = 0;
    const boundaries = [
        0,
        ...Array.from(refillBreakPoints).sort((a, b) => a - b),
        rawSeries.length,
    ];

    for (let b = 0; b < boundaries.length - 1; b++) {
        const segSlice = rawSeries
            .slice(boundaries[b], boundaries[b + 1])
            .filter(v => v !== null);

        if (segSlice.length >= 2) {
            const segDrop = segSlice[0] - segSlice[segSlice.length - 1];
            if (segDrop > 0) {
                estimatedConsumed += segDrop;
            }
        }
    }

    const startLevel = rawSeries[validIndices[0]];
    const endLevel = rawSeries[validIndices[validIndices.length - 1]];

    return {
        startLevel: Number(startLevel.toFixed(2)),
        endLevel: Number(endLevel.toFixed(2)),
        netChange: Number((endLevel - startLevel).toFixed(2)),
        estimatedConsumed: Number(estimatedConsumed.toFixed(2)),
        totalRefilled: Number(totalRefilled.toFixed(2)),
        refillEvents,
        smoothedSeries: fullSmoothed,
    };
}