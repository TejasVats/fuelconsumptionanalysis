import { ShieldAlert, Sliders, Fuel } from 'lucide-react';

export function GovernanceAndLogicBoxes({ warnings = [], assumptions = [], refillEvents = [] }) {
    return (
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Box 1: Data Cleansing Governance */}
            <div className="bg-[#111827]/90 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                        <ShieldAlert className="w-5 h-5 text-[#F59E0B]" />
                        <h2 className="text-base font-semibold text-white">Data Cleansing Governance</h2>
                    </div>
                    <span className="px-2.5 py-0.5 text-xs font-mono-tech rounded-full bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/30">
                        {warnings.length} Active Alerts
                    </span>
                </div>

                <div className="space-y-2.5 mb-4">
                    {warnings.length === 0 ? (
                        <p className="text-xs text-slate-400">No telemetry anomalies detected in this window.</p>
                    ) : (
                        warnings.map((w, idx) => (
                            <div key={idx} className="bg-[#0B0F17] border border-slate-800/90 rounded-lg p-3 text-xs text-slate-300 flex items-start gap-2.5">
                                <span className="text-[#F59E0B] font-mono-tech">0{idx + 1}</span>
                                <span>{w}</span>
                            </div>
                        ))
                    )}
                </div>

                {refillEvents.length > 0 && (
                    <div className="border-t border-slate-800 pt-3">
                        <p className="text-xs font-semibold text-[#10B981] mb-2 flex items-center gap-1.5">
                            <Fuel className="w-3.5 h-3.5" /> Detected Refuel / Top-Up Events
                        </p>
                        <div className="space-y-1.5">
                            {refillEvents.map((ev, i) => (
                                <div key={i} className="text-xs font-mono-tech text-slate-300 bg-[#10B981]/10 border border-[#10B981]/25 rounded px-3 py-1.5">
                                    +{ev.addedLitres} L added at {new Date(ev.timestamp).toLocaleTimeString()} (Post-level: {ev.levelAfter} L)
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Box 2: Telematics Inference Logic & Thresholds */}
            <div className="bg-[#111827]/90 border border-slate-800 rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                        <Sliders className="w-5 h-5 text-[#00F2FE]" />
                        <h2 className="text-base font-semibold text-white">Telematics Inference Logic & Thresholds</h2>
                    </div>
                    <span className="px-2.5 py-0.5 text-xs font-mono-tech rounded-full bg-[#00F2FE]/15 text-[#00F2FE] border border-[#00F2FE]/30">
                        Heavy Commercial Profile
                    </span>
                </div>

                <ul className="space-y-2.5">
                    {assumptions.map((rule, idx) => (
                        <li key={idx} className="bg-[#0B0F17] border border-slate-800/90 rounded-lg p-3 text-xs text-slate-300 leading-relaxed">
                            {rule}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}