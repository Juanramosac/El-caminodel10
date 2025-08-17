import { Type } from "@google/genai";

export const GEMINI_MODEL = 'gemini-2.5-flash';
export const IMAGEN_MODEL = 'imagen-3.0-generate-002';

export const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    description: {
      type: Type.STRING,
      description: "Una descripción concisa y visual de la escena actual (máximo 3-4 frases cortas) en la vida del futbolista."
    },
    choices: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Un array de exactamente 3 acciones posibles que el jugador puede tomar, relacionadas con el fútbol o su vida personal. Si isGameOver es true, este array puede estar vacío."
    },
    imagePrompt: {
      type: Type.STRING,
      description: "Un prompt vívido y detallado para un generador de imágenes de IA, capturando la escena en un estilo de fotografía deportiva dramática y fotorrealista."
    },
    team: {
      type: Type.STRING,
      description: "El nombre del equipo actual del jugador. Si el jugador no tiene equipo, debe ser 'Sin Equipo'."
    },
    isGameOver: {
        type: Type.BOOLEAN,
        description: "Establece esto a 'true' solo si la carrera del jugador termina definitivamente debido a una lesión grave, retiro, o una mala decisión que lo expulsa del deporte. De lo contrario, omite esta propiedad o establécela a 'false'."
    }
  },
  required: ["description", "choices", "imagePrompt", "team"],
};