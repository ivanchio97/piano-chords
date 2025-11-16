import { useState } from 'react'
import {BrowserRouter, Route, Routes} from 'react-router-dom'
import Main from './views/Main'
import Game from './views/Game'
import Config from './views/Config'


function App() {
  const [count, setCount] = useState(0)

  return (
  <BrowserRouter>
     <Routes>
      <Route path='/' element={<Config />} />
      <Route path='/game' element={<Game />} />
    </Routes>
  </BrowserRouter>
  )
}

export default App
