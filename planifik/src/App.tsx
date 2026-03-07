import { Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Canvas from './pages/Canvas'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={<Canvas />} />
    </Routes>
  )
}
