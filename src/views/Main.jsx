import React, { useState } from 'react';
import {useNavigate} from 'react-router-dom'
import '../styles/Main.css'
const Main = () => {

  const navigate = useNavigate()
  const template_chords = [
    {
      name:"Mayores",
      selected: false
    },
    {
      name:"Menores",
      selected: false
    },
    {
      name:"Sus2",
      selected: false
    },
    {
      name:"Sus4",
      selected: false
    }
  ]
  const [type, setType] = useState(template_chords)

  function play(){
    navigate('/game')
  }

  return (
    <div className='main'>
      <h1 className='logo'>Piano<span>CHORD</span></h1>
      <p>Elige los acordes que deseas practicar</p>
      <div className='type-buttons'>
        {
          type.map((element)=>{
            return <button>{element.name}</button>
          })
        }
      </div>
      <button className='play' onClick={play}>Jugar</button>
    </div>
  );
};

export default Main;