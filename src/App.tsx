import './App.css'
import { Toaster } from './components/ui/toast'
import { AudioConsole } from './features/audio/AudioConsole'

function App() {
  return (
    <>
      <div className="flex justify-center items-center h-screen">
        <AudioConsole></AudioConsole>
      </div>
      <Toaster />
    </>
  )
}

export default App
