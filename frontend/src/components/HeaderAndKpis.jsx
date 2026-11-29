import { Truck, Clock, Fuel, Droplets, Gauge, Route } from 'lucide-react';

export function HeaderBanner({ metadata }) {
    const qualityPct = metadata.rawPointCount
        ? ((metadata.validPointCount / metadata.rawPointCount) * 100).toFixed(2)
        : '100.00';

    return (
        <header className="bg-[#111827]/90 border border-slate-800 rounded-xl p-5 mb-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
                <div className="p-3 rounded-lg bg-[#00F2FE]/10 border border-[#00F2FE]/30 text-[#00F2FE]">
                    <Truck className="w-6 h-6" />
                </div>
                <div>
                    <div className="flex items-center gap-3">
                        <h1 className="text-xl font-bold tracking-tight text-white">
                            Vehicle Telematics — <span className="font-mono-tech text-[#00F2FE]">{metadata.vehicleNumber}</span>
                        </h1>
                        <span className="px-2.5 py-0.5 text-xs font-mono-tech rounded-full bg-[#10B981]/15 text-[#10B981] border border-[#10B981]/30">
                            LIVE API • 24H WINDOW
                        </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 font-mono-tech">
                        Window: {metadata.dateFrom || 'Start'} → {metadata.dateTo || 'End'} ({metadata.timezone})
                    </p>
                </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tech">
                <div className="bg-[#0B0F17] border border-slate-800 px-3.5 py-2 rounded-lg">
                    <span className="text-slate-400 block">INGESTED PINGS</span>
                    <span className="text-white font-semibold">
                        {metadata.validPointCount} / {metadata.rawPointCount} valid ({qualityPct}%)
                    </span>
                </div>
                <div className="bg-[#0B0F17] border border-slate-800 px-3.5 py-2 rounded-lg">
                    <span className="text-slate-400 block">DURATION</span>
                    <span className="text-[#00F2FE] font-semibold">{metadata.durationHours} Hours</span>
                </div>
            </div>
        </header>
    );
}

export function KpiGrid({ summary }) {
    const { fuel, adBlue } = summary;
    const formatMins = (m) => `${Math.floor(m / 60)}h ${m % 60}m`;

    const cards = [
        {
            title: 'Fuel Tank Level',
            value: `${fuel.startLevel ?? '--'} → ${fuel.endLevel ?? '--'} L`,
            sub: `Net: ${fuel.netChange > 0 ? '+' : ''}${fuel.netChange} L | Refilled: +${fuel.totalRefilled} L`,
            accent: 'text-[#00F2FE]',
            icon: Fuel,
        },
        {
            title: 'Estimated Fuel Burned',
            value: `${fuel.estimatedConsumed} L`,
            sub: `${fuel.refillEvents?.length || 0} refill event(s) isolated`,
            accent: 'text-[#F59E0B]',
            icon: Fuel,
        },
        {
            title: 'AdBlue (DEF) Used',
            value: `${adBlue.estimatedConsumed} L`,
            sub: `Start ${adBlue.startLevel ?? '--'} L → End ${adBlue.endLevel ?? '--'} L`,
            accent: 'text-[#10B981]',
            icon: Droplets,
        },
        {
            title: 'Total Distance',
            value: `${summary.totalDistanceKm} km`,
            sub: 'Validated odometer deltas',
            accent: 'text-[#00F2FE]',
            icon: Route,
        },
        {
            title: 'Fuel Efficiency',
            value: summary.fuelEfficiencyKmPerLitre ? `${summary.fuelEfficiencyKmPerLitre} km/L` : 'N/A',
            sub: 'Distance ÷ Estimated Fuel Burned',
            accent: 'text-[#10B981]',
            icon: Gauge,
        },
        {
            title: 'Operational Time Split',
            value: `${formatMins(summary.movingMinutes)} Moving`,
            sub: `Idle: ${formatMins(summary.idleMinutes)} • Gaps: ${formatMins(summary.gapMinutes)}`,
            accent: 'text-white',
            icon: Clock,
        },
    ];

    return (
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            {cards.map((c) => {
                const Icon = c.icon;
                return (
                    <div key={c.title} className="bg-[#111827]/90 border border-slate-800 rounded-xl p-4 hover:border-slate-700 transition">
                        <div className="flex items-center justify-between text-slate-400 text-xs uppercase tracking-wider mb-2">
                            <span>{c.title}</span>
                            <Icon className={`w-4 h-4 ${c.accent}`} />
                        </div>
                        <div className={`text-2xl font-bold font-mono-tech ${c.accent}`}>{c.value}</div>
                        <div className="text-xs text-slate-400 mt-1.5 font-mono-tech">{c.sub}</div>
                    </div>
                );
            })}
        </section>
    );
}