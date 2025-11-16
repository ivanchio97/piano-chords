import React, { useEffect, useState } from 'react';
import '../styles/Chord.css'
import { Chord, Note } from 'tonal';

const Chords = ({ tone = 'C', setOpen }) => {

  // Mantengo tus posiciones exactas
  const PIANO_LAYOUT = [
    { note: "C",  left: 20,  type: "white" },
    { note: "C#", left: 30,  type: "black" },
    { note: "D",  left: 40,  type: "white" },
    { note: "D#", left: 50,  type: "black" },
    { note: "E",  left: 60,  type: "white" },
    { note: "F",  left: 85,  type: "white" },
    { note: "F#", left: 93,  type: "black" },
    { note: "G",  left: 105, type: "white" },
    { note: "G#", left: 114, type: "black" },
    { note: "A",  left: 125, type: "white" },
    { note: "A#", left: 135, type: "black" },
    { note: "B",  left: 148, type: "white" }
  ];

  const chordNotesFromTonal = Chord.get(tone).notes || [];
  const [bolitas, setBolitas] = useState([]);

  // Mapa explícito flats -> sharps (por seguridad)
  const FLAT_TO_SHARP = {
    "Db": "C#",
    "Eb": "D#",
    "Gb": "F#",
    "Ab": "G#",
    "Bb": "A#",
    "Cb": "B",
    "Fb": "E",
    "E#": "F",
    "B#": "C"
  };

  // Asegura que la nota quede en el set de 12 con # cuando sea posible
  function normalizeToSharp(note) {
    if (!note) return note;
    // Primero usa enharmonic para resolver Cb -> B, B# -> C, etc.
    let enh = Note.enharmonic(note);

    // Si enharmonic ya queda en la lista de 12, devuélvelo
    const NORMAL = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
    if (NORMAL.includes(enh)) return enh;

    // Si enharmonic devolvió un bemol (Db, Eb...), conviértelo por el mapa
    if (FLAT_TO_SHARP[enh]) return FLAT_TO_SHARP[enh];

    // Si enh no está en NORMAL y no está en el mapa, intentar mapear por clave:
    // ej: si recibimos "Eb4" o "Eb3" (con octava), quitar la octava antes de mapear
    const m = enh.match(/^([A-G][b#]?)/);
    if (m) {
      const pc = m[1];
      if (NORMAL.includes(pc)) return pc;
      if (FLAT_TO_SHARP[pc]) return FLAT_TO_SHARP[pc];
    }

    // fallback: devolver enh (último recurso)
    return enh;
  }

  // Busca el key object en tu layout probando varias alternativas
  function findKeyForNote(note) {
    if (!note) return null;

    const normalized = normalizeToSharp(note);

    // 1) búsqueda directa
    let found = PIANO_LAYOUT.find(k => k.note === normalized);
    if (found) return { ...found, note: normalized };

    // 2) buscar comparando enharmonic de la nota del layout
    found = PIANO_LAYOUT.find(k => {
      const kEnh = Note.enharmonic(k.note);
      return kEnh === normalized || Note.enharmonic(normalized) === k.note;
    });
    if (found) return { ...found, note: found.note };

    // 3) intentar con el mapa flats->sharps (por si enharmonic devolvió flats)
    const manual = Object.keys(FLAT_TO_SHARP).find(k => FLAT_TO_SHARP[k] === normalized);
    if (manual) {
      const alt = FLAT_TO_SHARP[manual];
      found = PIANO_LAYOUT.find(k => k.note === alt);
      if (found) return { ...found, note: alt };
    }

    // 4) si no encontramos nada, devolver null (se filtrará luego)
    return null;
  }

  useEffect(() => {
    // Obtén notas del acorde (si Chord.get devolvió vacío -> [])
    const notes = chordNotesFromTonal || [];

    // Mapea y busca la posición en el layout (con normalización robusta)
    const nuevo = notes
      .map(n => {
        const keyObj = findKeyForNote(n);
        // añadimos también la nota normalizada para mostrarla
        if (keyObj) return { ...keyObj, original: n };
        return null;
      })
      .filter(Boolean); // elimina nulls

    setBolitas(nuevo);
  }, [tone]); // escuchamos tone (la prop) - no hacer dependencia en Chord.get(...) fuera

  return (
    <div className='modal'>
      <div>
        <button className='close-btn' onClick={() => setOpen(false)}>X</button>
      </div>

      <img src="/pian.png" alt="" className='keyboard' />

      <h3>{tone}</h3>

      <div className='bolitas'>
        {bolitas.map((element, index) => (
          <div
            key={index}
            style={{
              position: 'absolute',
              left: element.left,
              top: element.type === "black" ? 80 : 130,
            }}
            title={`${element.original} -> ${element.note}`}
          >
            {}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Chords;
