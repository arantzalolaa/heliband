import {
  Component,
  OnDestroy,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';

import {
  IonContent,
  IonIcon,
  ToastController,
} from '@ionic/angular/standalone';

import { addIcons } from 'ionicons';
import {
  arrowBackOutline,
  cameraOutline,
  checkmarkCircleOutline,
  chevronBackOutline,
  chevronForwardOutline,
  informationCircleOutline,
  refreshOutline,
  sparklesOutline,
  trashOutline,
} from 'ionicons/icons';

import {
  SKIN_TYPE_VALUES,
  SkinAnalysisAnswers,
  SkinAnalysisQuestion,
  SkinAnalysisResult,
} from '../../../core/models/skin-profile';
import {
  SkinAnalysisService,
} from '../../../core/services/skin-analysis';
import { AuthService } from '../../../core/services/auth';
import { LocalStorage } from '../../../core/services/local-storage';
import {
  SkinAnalysisAiService,
} from '../../../core/services/skin-analysis-ai';
import {
  UserProfileService,
} from '../../../core/services/user-profile';
import {
  HeliButtonComponent,
} from '../../../shared/components/heli-button/heli-button.component';
import {
  HeliCardComponent,
} from '../../../shared/components/heli-card/heli-card.component';

type SkinAnalysisFlowState =
  | 'intro'
  | 'questionnaire'
  | 'camera'
  | 'analyzing'
  | 'result'
  | 'saving'
  | 'error';

interface SkinAnalysisDraft {
  answers: SkinAnalysisAnswers;
  currentQuestionIndex: number;
}

@Component({
  selector: 'app-skin-analysis',
  templateUrl: './skin-analysis.page.html',
  styleUrls: ['./skin-analysis.page.scss'],
  standalone: true,
  imports: [
    IonContent,
    IonIcon,
    HeliButtonComponent,
    HeliCardComponent,
  ],
})
export class SkinAnalysisPage implements OnDestroy {
  private readonly router = inject(Router);
  private readonly toastController =
    inject(ToastController);
  private readonly skinAnalysisService =
    inject(SkinAnalysisService);
  private readonly authService = inject(AuthService);
  private readonly localStorage = inject(LocalStorage);
  private readonly skinAnalysisAiService =
    inject(SkinAnalysisAiService);
  private readonly userProfileService =
    inject(UserProfileService);

  readonly questions =
    this.skinAnalysisService.questions;
  readonly skinTypes = SKIN_TYPE_VALUES;

  flowState: SkinAnalysisFlowState = 'intro';
  currentQuestionIndex = 0;
  answers: SkinAnalysisAnswers = {};
  result: SkinAnalysisResult | null = null;
  questionError = '';
  generalError = '';
  isSaving = false;
  hasDraft = false;
  photoFile: File | null = null;
  photoPreviewUrl = '';
  aiConsent = false;
  isAnalyzing = false;
  resultWasAdjusted = false;

  constructor() {
    addIcons({
      arrowBackOutline,
      cameraOutline,
      checkmarkCircleOutline,
      chevronBackOutline,
      chevronForwardOutline,
      informationCircleOutline,
      refreshOutline,
      sparklesOutline,
      trashOutline,
    });

    this.restoreDraft();
  }

  ngOnDestroy(): void {
    this.releasePhotoPreview();
  }

  get currentQuestion(): SkinAnalysisQuestion {
    return this.questions[
      this.currentQuestionIndex
    ];
  }

  get selectedAnswer(): string | undefined {
    return this.answers[
      this.currentQuestion.id
    ];
  }

  get isLastQuestion(): boolean {
    return this.currentQuestionIndex ===
      this.questions.length - 1;
  }

  get progressPercentage(): number {
    return Math.round(
      ((this.currentQuestionIndex + 1) /
        this.questions.length) *
        100,
    );
  }

  startAnalysis(): void {
    if (!this.hasDraft) {
      this.answers = {};
      this.result = null;
      this.currentQuestionIndex = 0;
    }
    this.questionError = '';
    this.generalError = '';
    this.flowState = 'questionnaire';
  }

  startNewAnalysis(): void {
    this.clearDraft();
    this.startAnalysis();
  }

  selectOption(optionId: string): void {
    if (this.flowState !== 'questionnaire') {
      return;
    }

    this.answers = {
      ...this.answers,
      [this.currentQuestion.id]: optionId,
    };
    this.questionError = '';
    this.persistDraft();
  }

  goToPreviousQuestion(): void {
    if (this.currentQuestionIndex === 0) {
      return;
    }

    this.currentQuestionIndex -= 1;
    this.questionError = '';
    this.persistDraft();
  }

  goToNextQuestion(): void {
    if (!this.selectedAnswer) {
      this.questionError =
        'Selecciona una opción para continuar.';
      return;
    }

    if (this.isLastQuestion) {
      this.finishQuestionnaire();
      return;
    }

    this.currentQuestionIndex += 1;
    this.questionError = '';
    this.persistDraft();
  }

  reviewAnswers(): void {
    this.currentQuestionIndex = 0;
    this.questionError = '';
    this.generalError = '';
    this.flowState = 'questionnaire';
  }

  repeatAnalysis(): void {
    this.startNewAnalysis();
  }

  onAnalysisPhotoSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';

    if (!file) {
      return;
    }

    this.releasePhotoPreview();
    this.photoFile = file;
    this.photoPreviewUrl = URL.createObjectURL(file);
    this.generalError = '';
  }

  removeAnalysisPhoto(): void {
    this.releasePhotoPreview();
    this.photoFile = null;
  }

  onAiConsentChanged(event: Event): void {
    this.aiConsent =
      (event.target as HTMLInputElement).checked;
    this.generalError = '';
  }

  async analyzePhoto(): Promise<void> {
    if (this.isAnalyzing) {
      return;
    }

    if (!this.photoFile) {
      this.generalError =
        'Toma o selecciona una foto para continuar.';
      return;
    }

    if (!this.aiConsent) {
      this.generalError =
        'Confirma que aceptas enviar esta foto para el análisis orientativo.';
      return;
    }

    this.generalError = '';
    this.isAnalyzing = true;
    this.flowState = 'analyzing';

    try {
      this.result = await this.skinAnalysisAiService
        .analyze(this.answers, this.photoFile);
      this.resultWasAdjusted = false;
      this.flowState = 'result';
    } catch (error: unknown) {
      console.error(
        'Error técnico en el análisis visual:',
        error,
      );

      this.generalError =
        this.getAnalysisErrorMessage(error);
      this.flowState = 'camera';
    } finally {
      this.isAnalyzing = false;
    }
  }

  adjustResult(
    skinType: SkinAnalysisResult['skinType'],
  ): void {
    if (!this.result) {
      return;
    }

    this.result = {
      ...this.result,
      skinType,
    };
    this.resultWasAdjusted = true;
  }

  async saveResult(): Promise<void> {
    if (
      this.isSaving ||
      !this.result
    ) {
      return;
    }

    this.isSaving = true;
    this.generalError = '';
    this.flowState = 'saving';

    try {
      if (this.resultWasAdjusted) {
        await this.userProfileService
          .saveSkinTypeOverride(
            this.result.skinType,
          );
      } else {
        await this.userProfileService
          .saveSkinAnalysisResult(
            this.result.skinType,
          );
      }

      this.clearDraft();

      const toast =
        await this.toastController.create({
          message:
            'Tu resultado orientativo se guardó correctamente.',
          duration: 2600,
          position: 'top',
          positionAnchor: 'heli-toast-safe-anchor',
          cssClass: 'heli-toast',
          icon: 'checkmark-circle-outline',
          buttons: [{ icon: 'close-outline', role: 'cancel', side: 'end' }],
        });

      await toast.present();

      await this.router.navigateByUrl(
        '/tabs/profile',
        {
          replaceUrl: true,
        },
      );
    } catch (error: unknown) {
      console.error(
        'Error técnico al guardar el análisis de piel:',
        error,
      );

      this.generalError =
        'No pudimos guardar tu resultado. Revisa tu conexión e inténtalo nuevamente.';
      this.flowState = 'error';
    } finally {
      this.isSaving = false;
    }
  }

  retrySave(): void {
    if (!this.result) {
      this.flowState = 'intro';
      return;
    }

    void this.saveResult();
  }

  goBack(): void {
    if (this.isSaving) {
      return;
    }

    void this.router.navigateByUrl(
      '/tabs/profile',
    );
  }

  private finishQuestionnaire(): void {
    this.questionError = '';
    this.generalError = '';
    this.flowState = 'camera';
  }

  private getAnalysisErrorMessage(
    error: unknown,
  ): string {
    const message =
      error instanceof Error ? error.message : '';
    const normalizedMessage = message.toLowerCase();

    if (message === 'skin-analysis/insufficient-photo') {
      return 'La foto no tiene iluminación o nitidez suficiente. Intenta de nuevo con luz natural uniforme.';
    }

    if (message === 'skin-analysis/photo-too-large') {
      return 'La foto no puede superar 5 MB.';
    }

    if (message === 'skin-analysis/invalid-photo-type') {
      return 'Usa una imagen JPG, PNG o WebP.';
    }

    if (normalizedMessage.includes('skin-analysis/ai-credential-invalid')) {
      return 'El análisis con IA no está disponible por un problema de configuración. Tus respuestas siguen guardadas.';
    }

    if (
      normalizedMessage.includes('429') ||
      normalizedMessage.includes('resource-exhausted') ||
      normalizedMessage.includes('prepayment') ||
      normalizedMessage.includes('quota')
    ) {
      return 'El servicio de IA alcanzó su límite disponible. Tus respuestas siguen guardadas; inténtalo más tarde.';
    }

    return 'No pudimos realizar el análisis con IA. Inténtalo nuevamente en unos minutos.';
  }

  private restoreDraft(): void {
    const draft = this.localStorage.get<SkinAnalysisDraft>(
      this.getDraftKey(),
    );

    if (!draft) {
      return;
    }

    const lastQuestionIndex = this.questions.length - 1;
    this.answers = draft.answers ?? {};
    this.currentQuestionIndex = Math.min(
      Math.max(draft.currentQuestionIndex ?? 0, 0),
      lastQuestionIndex,
    );
    this.hasDraft = Object.keys(this.answers).length > 0;
  }

  private persistDraft(): void {
    this.localStorage.set<SkinAnalysisDraft>(
      this.getDraftKey(),
      {
        answers: this.answers,
        currentQuestionIndex: this.currentQuestionIndex,
      },
    );
    this.hasDraft = true;
  }

  private clearDraft(): void {
    this.localStorage.remove(this.getDraftKey());
    this.answers = {};
    this.currentQuestionIndex = 0;
    this.result = null;
    this.hasDraft = false;
    this.aiConsent = false;
    this.removeAnalysisPhoto();
  }

  private getDraftKey(): string {
    const uid =
      this.authService.currentUser?.uid ?? 'guest';

    return `heliband.skin-analysis-draft.${uid}`;
  }

  private releasePhotoPreview(): void {
    if (this.photoPreviewUrl) {
      URL.revokeObjectURL(this.photoPreviewUrl);
      this.photoPreviewUrl = '';
    }
  }
}
