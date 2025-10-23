import * as React from "react";

type Theme = "light" | "dark" | "system";

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
    const [theme, setTheme] = React.useState<Theme>(() => {
        return (localStorage.getItem("theme") as Theme) || "system";
    });

    React.useEffect(() => {
        const root = window.document.documentElement;
        const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;

        root.classList.remove("light", "dark");

        if (theme === "system") {
            root.classList.add(prefersDark ? "dark" : "light");
        } else {
            root.classList.add(theme);
        }

        localStorage.setItem("theme", theme);
    }, [theme]);

    return (
        <ThemeContext.Provider value={{ theme, setTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

interface ThemeContextValue {
    theme: "light" | "dark" | "system";
    setTheme: (theme: Theme) => void;
}

export const ThemeContext = React.createContext<ThemeContextValue>({
    theme: "system",
    setTheme: () => {},
});

export const useTheme = () => React.useContext(ThemeContext);
