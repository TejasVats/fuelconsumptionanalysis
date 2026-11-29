import {
    ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid,
    AreaChart, Area, ComposedChart, Bar, Legend,
} from 'recharts';

const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function TelemetryCharts({ timelineSeries, hourlyBreakdown = [] }) {
    const chartPoints = timelineSeries.filter((_, i) => i % 2 === 0);

    return (
        <div className="space-y-6 mb-6">
            {/* Row 1: Fuel & AdBlue Dual Chart + Speed Dynamics */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-[#111827]/90 border border-slate-800 rounded-xl p-5">
                    <h2 className="text-sm font-semibold text-white mb-1">
                        Dual Fluid Levels (Raw Sensor Jitter vs. Median Smoothed)
                    </h2>
                    <p className="text-xs text-slate-400 mb-4">
                        Faint curve shows raw slosh noise; solid curves show filtered Fuel & AdBlue levels (L)
                    </p>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={chartPoints}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                                <XAxis dataKey="timestamp" tickFormatter={formatTime} stroke="#64748B" fontSize={11} />
                                <YAxis stroke="#64748B" fontSize={11} />
                                <Tooltip
                                    labelFormatter={formatTime}
                                    contentStyle={{ backgroundColor: '#0B0F17', borderColor: '#334155', fontSize: '12px' }}
                                />
                                <Legend />
                                <Line type="monotone" dataKey="rawFuel" name="Raw Fuel (L)" stroke="#00F2FE" strokeOpacity={0.28} dot={false} strokeWidth={1} />
                                <Line type="monotone" dataKey="smoothedFuel" name="Smoothed Fuel (L)" stroke="#00F2FE" dot={false} strokeWidth={2.5} />
                                <Line type="monotone" dataKey="smoothedAdBlue" name="Smoothed AdBlue (L)" stroke="#10B981" dot={false} strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="bg-[#111827]/90 border border-slate-800 rounded-xl p-5">
                    <h2 className="text-sm font-semibold text-white mb-1">
                        Speed Dynamics & Activity Timeline
                    </h2>
                    <p className="text-xs text-slate-400 mb-4">
                        Vehicle velocity profile (km/h) across the 24-hour reporting cycle
                    </p>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={chartPoints}>
                                <defs>
                                    <linearGradient id="speedGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                                <XAxis dataKey="timestamp" tickFormatter={formatTime} stroke="#64748B" fontSize={11} />
                                <YAxis stroke="#64748B" fontSize={11} />
                                <Tooltip
                                    labelFormatter={formatTime}
                                    contentStyle={{ backgroundColor: '#0B0F17', borderColor: '#334155', fontSize: '12px' }}
                                />
                                <Area type="monotone" dataKey="speed" name="Speed (km/h)" stroke="#10B981" fill="url(#speedGrad)" strokeWidth={2} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Row 2: Hourly Distance vs. Fuel Combo Chart */}
            {hourlyBreakdown.length > 0 && (
                <div className="bg-[#111827]/90 border border-slate-800 rounded-xl p-5">
                    <h2 className="text-sm font-semibold text-white mb-1">
                        Hourly Distance vs. Fuel Burned Correlation
                    </h2>
                    <p className="text-xs text-slate-400 mb-4">
                        Hourly odometer distance (km) compared against filtered fuel consumption (L)
                    </p>
                    <div className="h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <ComposedChart data={hourlyBreakdown}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                                <XAxis dataKey="hour" stroke="#64748B" fontSize={11} />
                                <YAxis yAxisId="left" stroke="#00F2FE" fontSize={11} />
                                <YAxis yAxisId="right" orientation="right" stroke="#F59E0B" fontSize={11} />
                                <Tooltip contentStyle={{ backgroundColor: '#0B0F17', borderColor: '#334155', fontSize: '12px' }} />
                                <Legend />
                                <Bar yAxisId="left" dataKey="distanceKm" name="Distance (km)" fill="#00F2FE" radius={[4, 4, 0, 0]} />
                                <Bar yAxisId="right" dataKey="fuelUsedL" name="Fuel Used (L)" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            )}
        </div>
    );
}