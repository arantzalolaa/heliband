import { Injectable, inject } from '@angular/core';
import {
  Functions,
  httpsCallable,
} from '@angular/fire/functions';

import {
  SKIN_TYPE_VALUES,
  SkinAnalysisAnswers,
  SkinAnalysisResult,
  SkinType,
} from '../models/skin-profile';
import { SkinAnalysisService } from './skin-analysis';

interface AiResponse {
  skinType: SkinType;
  photoQuality: 'sufficient' | 'insufficient';
  confidence: 'low' | 'medium' | 'high';
}

interface SkinAnalysisRequest {
  answers: SkinAnalysisAnswers;
  photo: {
    data: string;
    mimeType: string;
  };
}

const RESULT_DESCRIPTIONS: Record<SkinType, string> = {
  I: 'Tu piel suele ser muy sensible al sol y presenta poca tendencia a oscurecerse.',
  II: 'Tu piel suele ser sensible al sol y puede oscurecerse ligeramente.',
  III: 'Tu piel puede presentar sensibilidad inicial y suele oscurecerse de forma gradual.',
  IV: 'Tu piel suele oscurecerse con facilidad y presenta irritación con menor frecuencia.',
  V: 'Tu piel suele oscurecerse con mucha facilidad y rara vez presenta irritación por el sol.',
  VI: 'Tu piel presenta pigmentación profunda y normalmente no muestra irritación solar visible.',
};

@Injectable({
  providedIn: 'root',
})
export class SkinAnalysisAiService {
  private readonly functions = inject(Functions);
  private readonly questionnaire =
    inject(SkinAnalysisService);

  async analyze(
    answers: SkinAnalysisAnswers,
    photo: File,
  ): Promise<SkinAnalysisResult> {
    if (!this.questionnaire.isComplete(answers)) {
      throw new Error('skin-analysis/incomplete-questionnaire');
    }

    this.validatePhoto(photo);

    const analyzeSkin = httpsCallable<
      SkinAnalysisRequest,
      AiResponse
    >(this.functions, 'analyzeSkin');
    const imageData = await this.fileToBase64(photo);
    const response = await analyzeSkin({
      answers,
      photo: {
        data: imageData,
        mimeType: photo.type,
      },
    });
    const parsed = response.data;

    if (parsed.photoQuality !== 'sufficient') {
      throw new Error('skin-analysis/insufficient-photo');
    }

    if (!SKIN_TYPE_VALUES.includes(parsed.skinType)) {
      throw new Error('skin-analysis/invalid-ai-result');
    }

    return {
      skinType: parsed.skinType,
      description:
        RESULT_DESCRIPTIONS[parsed.skinType],
    };
  }

  private validatePhoto(photo: File): void {
    if (
      !['image/jpeg', 'image/png', 'image/webp']
        .includes(photo.type)
    ) {
      throw new Error('skin-analysis/invalid-photo-type');
    }

    if (photo.size > 5 * 1024 * 1024) {
      throw new Error('skin-analysis/photo-too-large');
    }
  }

  private async fileToBase64(
    file: File,
  ): Promise<string> {
    return new Promise<string>(
      (resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(
          new Error('skin-analysis/photo-read-failed'),
        );
        reader.onloadend = () => {
          const result = reader.result;

          if (typeof result !== 'string') {
            reject(
              new Error('skin-analysis/photo-read-failed'),
            );
            return;
          }

          resolve(result.split(',')[1] ?? '');
        };
        reader.readAsDataURL(file);
      },
    );
  }
}
