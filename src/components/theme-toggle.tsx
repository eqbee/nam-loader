import { Moon, Sun } from "lucide-react";
import { Button } from "./ui/button";
import { useTheme } from "./theme-provider";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  return (
    <>
      <Button variant="ghost" size="icon" aria-label={`switch to ${theme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
        {theme === 'dark' && <Sun></Sun>}
        {theme === 'light' && <Moon></Moon>}
      </Button>
    </>
  )
}