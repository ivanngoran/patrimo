/**
 * Dashboard homepage — CA-1.5.6
 * Placeholder — sera remplacé par les widgets BI dans l'Epic 4
 */
export default function DashboardPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
                <p className="text-muted-foreground">
                    Vue d'ensemble de votre patrimoine
                </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {[
                    { title: 'Total Assets', value: '—' },
                    { title: 'En service', value: '—' },
                    { title: 'Attributions actives', value: '—' },
                    { title: 'Alertes', value: '—' },
                ].map((card) => (
                    <div
                        key={card.title}
                        className="rounded-xl border bg-card p-6 text-card-foreground shadow"
                    >
                        <p className="text-sm font-medium text-muted-foreground">{card.title}</p>
                        <p className="text-2xl font-bold">{card.value}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
