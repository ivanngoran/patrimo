'use client';

/**
 * Dashboard sidebar navigation
 * CA-1.5.3, CA-1.5.6
 *
 * Navigation: Assets, Attributions, Mouvements, Rapports, Alertes, Paramètres
 */
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Package,
    UserCheck,
    ArrowRightLeft,
    BarChart3,
    Bell,
    Settings,
    LayoutDashboard,
    ChevronLeft,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useUiStore } from '@/stores/ui.store';

const NAV_ITEMS = [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/assets', label: 'Assets', icon: Package },
    { href: '/attributions', label: 'Attributions', icon: UserCheck },
    { href: '/mouvements', label: 'Mouvements', icon: ArrowRightLeft },
    { href: '/rapports', label: 'Rapports', icon: BarChart3 },
    { href: '/alertes', label: 'Alertes', icon: Bell },
    { href: '/parametres', label: 'Paramètres', icon: Settings },
] as const;

export function Sidebar() {
    const pathname = usePathname();
    const { sidebarCollapsed, setSidebarCollapsed } = useUiStore();

    return (
        <aside
            className={cn(
                'flex h-screen flex-col border-r bg-sidebar-background text-sidebar-foreground transition-all duration-300',
                sidebarCollapsed ? 'w-16' : 'w-64',
            )}
        >
            {/* Logo */}
            <div className="flex h-14 items-center border-b px-4">
                {!sidebarCollapsed && (
                    <Link href="/" className="flex items-center gap-2 font-bold text-sidebar-primary">
                        <Package className="h-6 w-6" />
                        <span className="text-lg">Patrimo</span>
                    </Link>
                )}
                {sidebarCollapsed && (
                    <Link href="/" className="mx-auto">
                        <Package className="h-6 w-6 text-sidebar-primary" />
                    </Link>
                )}
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 p-2">
                {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                        item.href === '/'
                            ? pathname === '/'
                            : pathname.startsWith(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={cn(
                                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                                isActive
                                    ? 'bg-sidebar-accent text-sidebar-primary'
                                    : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                                sidebarCollapsed && 'justify-center px-0',
                            )}
                            title={sidebarCollapsed ? item.label : undefined}
                        >
                            <Icon className="h-4 w-4 shrink-0" />
                            {!sidebarCollapsed && <span>{item.label}</span>}
                        </Link>
                    );
                })}
            </nav>

            {/* Collapse toggle */}
            <div className="border-t p-2">
                <Button
                    variant="ghost"
                    size="sm"
                    className={cn('w-full', sidebarCollapsed && 'px-0')}
                    onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                >
                    <ChevronLeft
                        className={cn(
                            'h-4 w-4 transition-transform',
                            sidebarCollapsed && 'rotate-180',
                        )}
                    />
                    {!sidebarCollapsed && <span className="ml-2">Réduire</span>}
                </Button>
            </div>
        </aside>
    );
}
