import React, { useState } from 'react';
import '../styles/Piano.css'

const Piano = () => {

  const notes_template = [
    {nota: "C",color: "white"},
    {nota: "C#",color: "black"},
    {nota: "D",color: "white"},
    {nota: "D#",color: "black"},
    {nota: "E",color: "white"},
    {nota: "F",color: "white"},
    {nota: "F#",color: "black"},
    {nota: "G",color: "white"},
    {nota: "G#",color: "black"},
    {nota: "A",color: "white"},
    {nota: "A#",color: "black"},
    {nota: "B",color: "white"},
    {nota: "C",color: "white"}
  ]
  const [notes,setNotes] = useState(notes_template)

  return (
    <div className='piano'>
      {
        notes.map((item)=>{
          return(
            <div className={item.color == "white" ? "white-note" : "black-note"}>
              {item.nota}
            </div>
          )
        })
      }
    </div>
  );
};

export default Piano;