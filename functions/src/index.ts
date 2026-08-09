import {logger} from 'firebase-functions';
import {defineSecret} from 'firebase-functions/params';
import {
  HttpsError,
  onCall,
} from 'firebase-functions/v2/https';

const geminiApiKey = defineSecret('GEMINI_API_KEY');
const weatherApiKey = defineSecret('WEATHER_API_KEY');
const GEMINI_MODEL = 'gemini-3.5-flash-lite';
const MAX_IMAGE_BASE64_LENGTH = 7_000_000;

const SKIN_TYPES = [
  'I',
  'II',
  'III',
  'IV',
  'V',
  'VI',
] as const;

type SkinType = (typeof SKIN_TYPES)[number];
type PhotoQuality = 'sufficient' | 'insufficient';
type Confidence = 'low' | 'medium' | 'high';

interface SkinAnalysisInput {
  answers: Record<string, unknown>;
  photo: {
    data: string;
    mimeType: string;
  };
}

interface SkinAnalysisOutput {
  skinType: SkinType;
  photoQuality: PhotoQuality;
  confidence: Confidence;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{text?: string}>;
    };
  }>;
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
}

interface WeatherApiResponse {
  current?: {
    temp_c?: number;
    feelslike_c?: number;
    precip_mm?: number;
    cloud?: number;
    is_day?: number;
    last_updated_epoch?: number;
    condition?: {
      text?: string;
      code?: number;
    };
  };
  error?: {
    code?: number;
    message?: string;
  };
}

interface CurrentWeatherOutput {
  conditionCode: number;
  conditionText: string;
  isDay: boolean;
  temperatureC: number;
  feelsLikeC: number;
  cloudPercent: number;
  precipitationMm: number;
  observedAt: string;
}

interface QuestionDefinition {
  prompt: string;
  options: Record<string, string>;
}

const QUESTIONS: Record<string, QuestionDefinition> = {
  'unprotected-sun-reaction': {
    prompt: '¿Qué suele pasar con tu piel cuando te expones al sol sin protección?',
    options: {
      'burns-always-no-darkening': 'Se irrita o quema siempre y no se oscurece.',
      'burns-easily-little-darkening': 'Se irrita o quema con facilidad y se oscurece muy poco.',
      'burns-sometimes-gradual-darkening': 'A veces se irrita o quema y después se oscurece gradualmente.',
      'burns-rarely-darkens': 'Rara vez se irrita o quema y suele oscurecerse.',
      'burns-hardly-ever-darkens-easily': 'Casi nunca se irrita o quema y se oscurece con facilidad.',
      'no-noticed-burning-darkens-deeply': 'No he notado irritación o quemadura y se oscurece intensamente.',
    },
  },
  'tanning-ease': {
    prompt: '¿Con qué facilidad tu piel se broncea o se vuelve más oscura?',
    options: {
      'never-tans': 'No se broncea ni se vuelve más oscura.',
      'tans-with-great-difficulty': 'Lo hace con mucha dificultad.',
      'tans-lightly': 'Lo hace ligeramente y de forma gradual.',
      'tans-moderately': 'Lo hace de forma moderada.',
      'tans-easily': 'Lo hace con facilidad.',
      'tans-very-easily': 'Lo hace con mucha facilidad e intensidad.',
    },
  },
  'natural-skin-tone': {
    prompt: '¿Cómo describirías el tono natural de tu piel en una zona poco expuesta al sol?',
    options: {
      'very-light': 'Muy claro.',
      light: 'Claro.',
      'light-medium': 'Claro a intermedio.',
      medium: 'Intermedio.',
      dark: 'Oscuro.',
      'very-dark': 'Muy oscuro.',
    },
  },
  'natural-freckles': {
    prompt: '¿Con qué frecuencia aparecen pecas de forma natural en tu piel?',
    options: {
      'very-many-freckles': 'Tengo muchas.',
      'many-freckles': 'Tengo bastantes.',
      'some-freckles': 'Tengo algunas.',
      'few-freckles': 'Tengo pocas.',
      'very-few-freckles': 'Tengo muy pocas.',
      'no-freckles': 'No tengo pecas de forma natural.',
    },
  },
  'repeated-exposure-reaction': {
    prompt: '¿Cómo cambia normalmente tu piel después de varias exposiciones al sol?',
    options: {
      'repeated-burning-no-darkening': 'Sigue irritándose o quemándose y no se oscurece.',
      'mostly-burning-minimal-darkening': 'Se irrita con frecuencia y apenas se oscurece.',
      'burns-then-light-darkening': 'Puede irritarse y después se oscurece ligeramente.',
      'gradual-stable-darkening': 'Se oscurece de forma gradual y estable.',
      'easy-lasting-darkening': 'Se oscurece con facilidad y el cambio suele durar.',
      'deep-darkening-no-noticed-burning': 'Se oscurece intensamente sin que haya notado irritación o quemadura.',
    },
  },
};

export const analyzeSkin = onCall(
  {
    region: 'us-central1',
    enforceAppCheck: true,
    secrets: [geminiApiKey],
    timeoutSeconds: 60,
    memory: '256MiB',
    maxInstances: 10,
  },
  async (request): Promise<SkinAnalysisOutput> => {
    if (!request.auth) {
      throw new HttpsError(
        'unauthenticated',
        'Debes iniciar sesión para realizar el análisis.',
      );
    }

    const input = parseInput(request.data);
    const questionnaire = normalizeAnswers(input.answers);
    const apiResponse = await requestGemini(
      questionnaire,
      input.photo,
    );

    if (apiResponse.photoQuality !== 'sufficient') {
      throw new HttpsError(
        'failed-precondition',
        'skin-analysis/insufficient-photo',
      );
    }

    return apiResponse;
  },
);

export const getCurrentWeather = onCall(
  {
    region: 'us-central1',
    enforceAppCheck: true,
    secrets: [weatherApiKey],
    timeoutSeconds: 15,
    memory: '256MiB',
    maxInstances: 10,
  },
  async (request): Promise<CurrentWeatherOutput> => {
    if (!request.auth) {
      throw new HttpsError(
        'unauthenticated',
        'Debes iniciar sesión para consultar el clima.',
      );
    }

    if (!isRecord(request.data)) {
      throw new HttpsError('invalid-argument', 'La ubicación no es válida.');
    }

    const latitude = request.data['latitude'];
    const longitude = request.data['longitude'];
    if (
      typeof latitude !== 'number' ||
      !Number.isFinite(latitude) ||
      latitude < -90 ||
      latitude > 90 ||
      typeof longitude !== 'number' ||
      !Number.isFinite(longitude) ||
      longitude < -180 ||
      longitude > 180
    ) {
      throw new HttpsError('invalid-argument', 'La ubicación no es válida.');
    }

    return requestCurrentWeather(latitude, longitude);
  },
);

async function requestCurrentWeather(
  latitude: number,
  longitude: number,
): Promise<CurrentWeatherOutput> {
  const apiKey = weatherApiKey.value().trim();
  const query = `${latitude.toFixed(5)},${longitude.toFixed(5)}`;
  const endpoint = new URL('https://api.weatherapi.com/v1/current.json');
  endpoint.searchParams.set('key', apiKey);
  endpoint.searchParams.set('q', query);
  endpoint.searchParams.set('aqi', 'no');
  endpoint.searchParams.set('lang', 'es');
  let response: Response;

  try {
    response = await fetch(endpoint);
  } catch (error: unknown) {
    logger.error('No se pudo contactar WeatherAPI.', {
      errorType: externalErrorType(error),
    });
    throw new HttpsError('unavailable', 'El clima no está disponible en este momento.');
  }

  const payload = await response.json() as WeatherApiResponse;
  if (!response.ok) {
    logger.error('WeatherAPI rechazó la consulta.', {
      status: response.status,
      providerCode: payload.error?.code,
      providerMessage: payload.error?.message,
    });
    if (response.status === 401 || response.status === 403) {
      throw new HttpsError('failed-precondition', 'weather/configuration-invalid');
    }
    if (response.status === 429) {
      throw new HttpsError('resource-exhausted', 'El clima no está disponible temporalmente.');
    }
    throw new HttpsError('unavailable', 'El clima no está disponible en este momento.');
  }

  const current = payload.current;
  const condition = current?.condition;
  if (
    !current ||
    typeof current.temp_c !== 'number' ||
    typeof current.feelslike_c !== 'number' ||
    typeof current.precip_mm !== 'number' ||
    typeof current.cloud !== 'number' ||
    typeof current.is_day !== 'number' ||
    typeof current.last_updated_epoch !== 'number' ||
    typeof condition?.text !== 'string' ||
    typeof condition.code !== 'number'
  ) {
    throw new HttpsError('internal', 'El proveedor devolvió clima inválido.');
  }

  return {
    conditionCode: condition.code,
    conditionText: condition.text.trim(),
    isDay: current.is_day === 1,
    temperatureC: current.temp_c,
    feelsLikeC: current.feelslike_c,
    cloudPercent: current.cloud,
    precipitationMm: current.precip_mm,
    observedAt: new Date(current.last_updated_epoch * 1000).toISOString(),
  };
}

function parseInput(value: unknown): SkinAnalysisInput {
  if (!isRecord(value)) {
    throw new HttpsError('invalid-argument', 'Solicitud inválida.');
  }

  const answers = value['answers'];
  const photo = value['photo'];

  if (!isRecord(answers) || !isRecord(photo)) {
    throw new HttpsError('invalid-argument', 'Faltan datos del análisis.');
  }

  const data = photo['data'];
  const mimeType = photo['mimeType'];

  if (
    typeof data !== 'string' ||
    data.length === 0 ||
    data.length > MAX_IMAGE_BASE64_LENGTH ||
    typeof mimeType !== 'string' ||
    !['image/jpeg', 'image/png', 'image/webp'].includes(mimeType)
  ) {
    throw new HttpsError('invalid-argument', 'La fotografía no es válida.');
  }

  return {
    answers,
    photo: {data, mimeType},
  };
}

function normalizeAnswers(
  answers: Record<string, unknown>,
): Array<{question: string; answer: string}> {
  return Object.entries(QUESTIONS).map(([id, definition]) => {
    const answerId = answers[id];

    if (typeof answerId !== 'string') {
      throw new HttpsError('invalid-argument', 'El cuestionario está incompleto.');
    }

    const answer = definition.options[answerId];

    if (!answer) {
      throw new HttpsError('invalid-argument', 'El cuestionario contiene una respuesta inválida.');
    }

    return {
      question: definition.prompt,
      answer,
    };
  });
}

async function requestGemini(
  questionnaire: Array<{question: string; answer: string}>,
  photo: SkinAnalysisInput['photo'],
): Promise<SkinAnalysisOutput> {
  const apiKey = geminiApiKey.value().trim();
  const prompt = [
    'Estima un fototipo de Fitzpatrick I, II, III, IV, V o VI para personalización general de protección solar.',
    'No es un diagnóstico médico. No analices lesiones, manchas, identidad, origen étnico ni enfermedades.',
    'Las respuestas sobre reacción al sol son la evidencia principal. Usa la imagen de piel únicamente como señal complementaria.',
    'Marca photoQuality como insufficient si hay filtros, maquillaje, sombras fuertes, iluminación coloreada, desenfoque o no se observa piel suficiente.',
    'No aumentes la confianza basándote solo en el tono visible. Devuelve únicamente el JSON solicitado.',
    `Cuestionario: ${JSON.stringify(questionnaire)}`,
  ].join('\n');
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
  let response: Response;

  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        contents: [{
          role: 'user',
          parts: [
            {text: prompt},
            {inlineData: photo},
          ],
        }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: {
              skinType: {
                type: 'STRING',
                enum: [...SKIN_TYPES],
              },
              photoQuality: {
                type: 'STRING',
                enum: ['sufficient', 'insufficient'],
              },
              confidence: {
                type: 'STRING',
                enum: ['low', 'medium', 'high'],
              },
            },
            required: ['skinType', 'photoQuality', 'confidence'],
          },
        },
      }),
    });
  } catch (error: unknown) {
    logger.error('No se pudo contactar Gemini.', {
      errorType: externalErrorType(error),
    });
    throw new HttpsError('unavailable', 'El servicio de IA no está disponible.');
  }

  const payload = await response.json() as GeminiResponse;

  if (!response.ok) {
    logger.error('Gemini rechazó el análisis.', {
      status: response.status,
      geminiErrorCode: payload.error?.code,
      geminiErrorStatus: payload.error?.status,
      geminiErrorMessage: payload.error?.message,
    });

    if (response.status === 429) {
      throw new HttpsError('resource-exhausted', 'La cuota gratuita de IA se agotó temporalmente.');
    }

    if (response.status === 401 || response.status === 403) {
      logger.error('La credencial de Gemini fue rechazada.', {
        credentialType: apiKey.startsWith('AQ.') ?
          'authorization-key' :
          apiKey.startsWith('AIza') ? 'standard-api-key' : 'unknown',
      });
      throw new HttpsError(
        'failed-precondition',
        'skin-analysis/ai-credential-invalid',
      );
    }

    throw new HttpsError('unavailable', 'El servicio de IA no pudo completar el análisis.');
  }

  const text = payload.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? '')
    .join('')
    .trim();

  if (!text) {
    throw new HttpsError('internal', 'La IA no devolvió un resultado.');
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(text);
  } catch (error: unknown) {
    logger.error('Gemini devolvió JSON inválido.', error);
    throw new HttpsError('internal', 'La IA devolvió un resultado inválido.');
  }

  if (!isSkinAnalysisOutput(parsed)) {
    throw new HttpsError('internal', 'La IA devolvió un resultado fuera de rango.');
  }

  return parsed;
}

function isSkinAnalysisOutput(
  value: unknown,
): value is SkinAnalysisOutput {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value['skinType'] === 'string' &&
    SKIN_TYPES.includes(value['skinType'] as SkinType) &&
    ['sufficient', 'insufficient'].includes(
      String(value['photoQuality']),
    ) &&
    ['low', 'medium', 'high'].includes(
      String(value['confidence']),
    )
  );
}

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function externalErrorType(error: unknown): string {
  return error instanceof Error ? error.name : typeof error;
}
