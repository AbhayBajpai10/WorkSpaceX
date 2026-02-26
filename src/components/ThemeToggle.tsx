import { useAppStore } from '../lib/store';
import { Sun, Moon } from 'lucide-react';
import { useEffect } from 'react';

export default function ThemeToggle() {
    const { theme, toggleTheme } = useAppStore();

    useEffect(() => {
        const root = document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
        } else {
            root.classList.remove('dark');
        }
    }, [theme]);

    return (
        <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="w-8 h-8 flex items-center justify-center rounded-full transition-all duration-200
                 text-[var(--text-secondary)] hover:bg-gray-200 dark:hover:bg-gray-700
                 border border-gray-200 dark:border-gray-700 bg-(--card-bg)"
        >
            {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-500" />
            ) : (
                <Moon className="w-4 h-4 text-[#1a1a2e]" />
            )}
        </button>
    );
}
