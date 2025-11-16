import React, { useEffect, useState } from 'react';
import '../styles/Config.css'
import { generarProgresion } from '../utils/generator';
import Chords from './Chords';

const Config = () => {

  const template = {
    mayores: ["C","D","E","F","G","A","B"],
    menores: ["Cm","Dm","Em","Fm","Gm","Am","Bm"],
    sostenidosMayores: ["C#","D#","F#","G#","A#"],
    sostenidosMenores: ["C#m","D#m","F#m","G#m","A#m"]
  };

  const [tones, setTones] = useState(template.mayores);
  const [selectedTone, setSelectedTone] = useState("C");
  const [progresion, setProgresion] = useState([]);
  const [grade, setGrade] = useState("M"); // "M" o "m"
  const [flat, setFlat] = useState(false); // sostenido toggle
  const [open, setOpen] = useState(false);

  useEffect(()=>{
    if(grade === "M" && flat === false){
      setTones(template.mayores);
    }
    else if(grade === "m" && flat === false){
      setTones(template.menores);
    }
    else if(grade === "M" && flat === true){
      setTones(template.sostenidosMayores);
    }
    else if(grade === "m" && flat === true){
      setTones(template.sostenidosMenores);
    }
  },[grade,flat]);

  function changeGrade(){
    setGrade(prev => (prev === "M" ? "m" : "M"));
  }
  function changeFlat(){
    setFlat(prev => !prev);
  }

  // parse label like "C", "Cm", "C#", "C#m"
  function generate(label){
    let mode = "major";
    let root = label;

    if (typeof label !== "string") return;

    // detect minor (ends with 'm' and not like 'maj' — here buttons use 'Cm' simple)
    if (label.endsWith("m")) {
      mode = "minor";
      root = label.slice(0, -1); // remove trailing 'm'
    }

    // Now call generator that accepts (root, mode)
    const prog = generarProgresion(root, mode);
    setProgresion(prog);
  }

  function mostrarAcorde(acorde){
    // acorde es { nombre, tipo, ... }
    setSelectedTone(acorde.nombre);
    setOpen(true);
  }

  return (
    <div className='config'>
      Selecciona tono y acordes
      <div className='types'>
        <button
          className={`btn-white ${grade === "m" ? '' : 'not-selected' }`}
          onClick={changeGrade}
        >
          Menor
        </button>

        <button
          className={`btn-white ${flat ? '' : 'not-selected' }`}
          onClick={changeFlat}
        >
          Sostenido
        </button>
      </div>

      <div className='tones'>
        {
          tones.map((element, idx) => (
            <button
              className='btn'
              key={idx}
              onClick={() => generate(element)}
            >
              {element}
            </button>
          ))
        }
      </div>

      <div className='chords'>
        {
          progresion.map((element, i) => (
            <p
              key={i}
              className={`chord ${element.tipo === "paso" ? "" : "gold"}`}
              onClick={() => mostrarAcorde(element)}
            >
              {element.nombre}
            </p>
          ))
        }
      </div>

      {open && <Chords setOpen={setOpen} tone={selectedTone} />}
    </div>
  );
};

export default Config;
