'use client';

/**
 * Dashboard header — user menu, theme toggle, notifications
 * CA-1.5.3
 */
import { LogOut, User } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';

export function Header() {
    const { user, logout } = useAuth();

    return (
        <header className="flex h-14 items-center justify-between border-b bg-background px-6">
            <div>
                {/* Breadcrumb ou titre de page — extensible plus tard */}
            </div>
            <div className="flex items-center gap-2">
                <ThemeToggle />

                {user && (
                    <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 text-sm">
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                                <User className="h-4 w-4" />
                            </div>
                            <span className="hidden font-medium md:inline-block">
                                {user.firstName} {user.lastName}
                            </span>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={logout}
                            aria-label="Se déconnecter"
                        >
                            <LogOut className="h-4 w-4" />
                        </Button>
                    </div>
                )}
            </div>
        </header>
    );
}
