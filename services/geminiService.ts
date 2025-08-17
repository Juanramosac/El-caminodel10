import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { GEMINI_MODEL, IMAGEN_MODEL, RESPONSE_SCHEMA } from '../constants';
import type { Scene, PlayerGender } from '../types';

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const getGameScene = async (prompt: string): Promise<Scene> => {
  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
        temperature: 0.9,
      },
    });

    const jsonText = response.text.trim();
    const cleanedJson = jsonText.replace(/^```json\n?/, '').replace(/\n?```$/, '');
    
    const sceneData = JSON.parse(cleanedJson);

    if (!sceneData.description || !Array.isArray(sceneData.choices) || !sceneData.imagePrompt || !sceneData.team) {
        throw new Error("Invalid scene data structure received from AI.");
    }

    return sceneData as Scene;

  } catch (error) {
    console.error("Error generating game scene:", error);
    throw new Error("Failed to get a valid response from the storyteller AI.");
  }
};

export const generateInitialScene = async (gender: PlayerGender): Promise<Scene> => {
  const prompt = `Eres un maestro narrador para una simulación de carrera de un futbolista. Tu respuesta debe estar completamente en español.
    El protagonista es un ${gender} de 16 años, comenzando su carrera.
    Crea la primera escena. El jugador está en las inferiores de un club modesto. Crea un nombre para este club (ej: 'Atlético Esperanza', 'Unión Barrial FC'). Es el primer día de pretemporada.
    Describe el ambiente, los nervios y la ambición.
    Crea 3 opciones iniciales que definan su carácter: una enfocada en el esfuerzo, una en el talento natural y otra en socializar.
    Tu respuesta debe ser un objeto JSON que siga estrictamente el esquema proporcionado, incluyendo el nombre del equipo en la propiedad 'team'.
    El 'imagePrompt' debe ser una descripción fotorrealista de un ${gender} de 16 años en un campo de entrenamiento al amanecer.`;

  return getGameScene(prompt);
};

interface NextSceneParams {
    storyHistory: string[];
    gender: PlayerGender;
    age: number;
    season: number;
    chapter: number;
    currentTeam: string;
}

export const generateNextScene = async ({ storyHistory, gender, age, season, chapter, currentTeam }: NextSceneParams): Promise<Scene> => {
  const isTransferWindow = chapter === 20;

  const prompt = `Eres un motor de simulación de carrera para un juego de aventuras de texto sobre un futbolista ${gender}. Tu respuesta debe estar completamente en español y seguir estrictamente el esquema JSON.

  **Contexto del Jugador:**
  - **Género:** ${gender} (Usa pronombres apropiados en la narrativa)
  - **Edad:** ${age} años
  - **Equipo Actual:** ${currentTeam}
  - **Temporada Actual:** ${season}
  - **Capítulo Actual:** ${chapter} de 20
  - **Historial de Carrera:** El historial a continuación es un registro de escenas y decisiones. Analízalo para entender el rendimiento, la personalidad y la reputación del jugador.
  ---
  ${storyHistory.join('\n')}
  ---

  **Tu Tarea:**
  Basado en la última elección del jugador y su historial, genera la siguiente escena.
  - **Narrativa Realista:** Crea una trama larga y variada, equilibrando desafíos en el campo y fuera de él. Las decisiones deben tener consecuencias a largo plazo.
  - **Gestión del Equipo:** El jugador puede ser transferido, vendido o despedido. Actualiza el campo 'team' con el nuevo nombre del club si hay un cambio. Si una mala decisión lo deja sin contrato, establece el equipo como 'Sin Equipo'. Si no hay cambios, mantén el equipo actual.
  - **Riesgo y Fracaso:** La carrera puede terminar prematuramente. Si una decisión lleva a una lesión devastadora, un despido por indisciplina o un escándalo, establece 'isGameOver: true'.
  - **${isTransferWindow ? "¡VENTANA DE FICHAJES! (Capítulo 20)" : "Escena Normal"}**
  
  ${isTransferWindow 
    ? `**Instrucción Especial:** Es el final de la temporada. Genera una escena que resuma el rendimiento. Basado en su éxito (analiza el historial), preséntale opciones de transferencia. Pueden ser ofertas de clubes mejores, similares, o ninguna oferta si su rendimiento fue malo. Las elecciones deben ser sobre aceptar o rechazar estas ofertas. El campo 'team' debe reflejar la decisión final.`
    : `**Instrucción Normal:** Continúa la historia de forma lógica. Crea una nueva situación y 3 elecciones relevantes que la hagan avanzar.`
  }

  **Salida JSON:**
  Genera un objeto JSON con 'description', 'choices', 'imagePrompt', 'team', y opcionalmente 'isGameOver'. La descripción debe ser concisa y visual.`;

  return getGameScene(prompt);
};

export const generateImage = async (prompt: string): Promise<string> => {
    try {
        const response = await ai.models.generateImages({
            model: IMAGEN_MODEL,
            prompt: `${prompt}, dramatic sports photography, cinematic lighting, ultra realistic, 8k, action shot`,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: '16:9',
            },
        });

        if (response.generatedImages && response.generatedImages.length > 0) {
            const base64ImageBytes = response.generatedImages[0].image.imageBytes;
            return `data:image/jpeg;base64,${base64ImageBytes}`;
        } else {
            throw new Error("No images were generated.");
        }
    } catch (error) {
        console.error("Error generating image:", error);
        throw new Error("Failed to generate scene image.");
    }
};