// src/utils/generator.js
import { Key, Chord, Note } from 'tonal';

/* Configs de sufijos por tipo (prioridad para probar variantes válidas) */
const SUFFIXES_MAJOR = ["maj7", "add9", "6", "sus2", "sus4", "7"];
const SUFFIXES_MINOR = ["m7", "m9", "m6", "7"];
const SUFFIXES_DIM   = ["m7b5", "dim"];
const PASO_CANDIDATES = ["dim", "m7b5", "7", "sus2", "sus4"];

/* Normaliza nota a forma con sostenido (si aplica) */
function normalizeNoteToSharp(note) {
  if (!note) return note;
  const enh = Note.enharmonic(note);
  // Tonal.enharmonic puede devolver 'Db' etc — forzamos a la lista de 12 con '#'
  const NORMAL = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
  if (NORMAL.includes(enh)) return enh;
  // correcciones manuales raras
  if (enh === "Cb") return "B";
  if (enh === "B#") return "C";
  if (enh === "Fb") return "E";
  if (enh === "E#") return "F";
  // fallback: return enh
  return enh;
}

/* split chord like "Dm" -> {root: "D", quality: "m"} */
function splitChord(acorde) {
  const m = acorde.match(/^([A-G]{1}(?:#|b)?)(.*)$/);
  if (!m) return { root: acorde, quality: "" };
  return { root: m[1], quality: m[2] || "" };
}

/* valida si Tonal reconoce el nombre de acorde */
function isValidChord(name) {
  if (!name) return false;
  const c = Chord.get(name);
  return Array.isArray(c.notes) && c.notes.length > 0;
}

/* Construye una variante válida para embellecer la triada base */
function embellecerAcordeValido(acordeBase) {
  if (!acordeBase) return acordeBase;

  // Si Tonal ya reconoce el mismo nombre, devolvemos
  if (isValidChord(acordeBase)) return acordeBase;

  const { root, quality } = splitChord(acordeBase);

  let candidates = [];

  if (quality.includes("dim")) {
    candidates = SUFFIXES_DIM.map(s => root + s);
  } else if (quality.includes("m")) {
    candidates = SUFFIXES_MINOR.map(s => root + s);
  } else {
    candidates = SUFFIXES_MAJOR.map(s => root + s);
  }

  // probar root simple primero
  candidates.unshift(root);

  for (const cand of candidates) {
    if (isValidChord(cand)) return cand;
  }

  // fallback: devolver acordeBase tal cual (Tonal lo rechazará, pero raro)
  return acordeBase;
}

/* Genera acorde de paso válido (probar candidatos y validar con Tonal) */
function generarAcordeDePasoValido(root) {
  if (Math.random() > 0.45) return null; // 45% probabilidad

  const candidates = PASO_CANDIDATES.map(s => root + s);
  // también probar sus2/sus4 explícitos sin 'm'
  candidates.push(root + "sus2", root + "sus4");

  for (const cand of candidates) {
    if (isValidChord(cand)) return cand;
  }

  // fallback a root + "7" si válido
  if (isValidChord(root + "7")) return root + "7";

  return null;
}

/* mezcla */
function mezclar(arr) {
  return arr.map(v => ({v, r: Math.random()}))
    .sort((a,b) => a.r - b.r)
    .map(x => x.v);
}

/**
 * generarProgresion(root, mode)
 * - root: "C", "C#", "D", etc (sin sufijo 'm')
 * - mode: "major" | "minor"
 * Devuelve array de objetos: { nombre: "Cmaj7", tipo: "principal"|"paso", notes: ["C","E","G","B"] }
 */
export function generarProgresion(root = "C", mode = "major") {
  if (!root) root = "C";
  const tonic = root;

  // Obtener triadas según modo
  const keyData = mode === "minor"
    ? Key.minorKey(tonic)
    : Key.majorKey(tonic);

  // En minorKey, usar natural triads (natural.triads) si existe
  const triads = mode === "minor"
    ? (keyData && keyData.natural && keyData.natural.triads ? keyData.natural.triads : keyData.triads || [])
    : (keyData && keyData.triads ? keyData.triads : []);

  // Fallback si Tonal no devolvió triads
  const acordesBase = Array.isArray(triads) && triads.length ? triads : ["C","Dm","Em","F","G","Am","Bdim"];

  // duplicar para asegurar al menos 2 apariciones
  let lista = [...acordesBase, ...acordesBase];

  // mezclar
  lista = mezclar(lista);

  const resultado = [];

  for (let i = 0; i < lista.length; i++) {
    const acordeBase = lista[i]; // ej "Dm" o "C"

    // 1) embellecer con variante válida
    const embellecido = embellecerAcordeValido(acordeBase);

    // 2) si Tonal lo reconoce, obtener notas y normalizarlas
    const chordData = Chord.get(embellecido);
    let notes = Array.isArray(chordData.notes) ? chordData.notes.slice() : [];

    // normalizar cada nota a forma con '#'
    notes = notes.map(n => normalizeNoteToSharp(n));

    // push principal (si no tiene notas válidas, intentar fallback con acordeBase limpio)
    if (!notes.length) {
      // intentar con la triada base
      const fallback = Chord.get(acordeBase);
      notes = Array.isArray(fallback.notes) ? fallback.notes.map(n => normalizeNoteToSharp(n)) : [];
    }

    resultado.push({
      nombre: embellecido,
      tipo: "principal",
      notes
    });

    // 3) intentar acorde de paso
    const { root: raiz } = splitChord(acordeBase);
    const raizNorm = normalizeNoteToSharp(raiz);
    const paso = generarAcordeDePasoValido(raizNorm);

    if (paso) {
      // obtener notas del paso y normalizarlas
      const pasoData = Chord.get(paso);
      const pasoNotes = Array.isArray(pasoData.notes) ? pasoData.notes.map(n => normalizeNoteToSharp(n)) : [];
      resultado.push({
        nombre: paso,
        tipo: "paso",
        notes: pasoNotes
      });
    }
  }

  return resultado;
}

export default generarProgresion;
