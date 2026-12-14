import './App.css'
import { ThemeProvider } from '@/components/theme-provider'
import { Toaster } from '@/components/ui/toast'
import { AudioConsole } from './features/audio/AudioConsole'
import { ThemeToggle } from './components/theme-toggle'
import { TooltipProvider } from './components/ui/tooltip'

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <TooltipProvider>
        <div className="flex flex-col h-screen">
          <div className="flex justify-end">
            <ThemeToggle></ThemeToggle>
          </div>
          <div className="flex justify-center items-center grow">
            <AudioConsole></AudioConsole>
          </div>
        </div>
        <Toaster />
      </TooltipProvider>
    </ThemeProvider>
  )
}

export default App
