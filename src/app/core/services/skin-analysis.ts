import { Injectable } from '@angular/core';

import {
  SkinAnalysisAnswers,
  SkinAnalysisQuestion,
} from '../models/skin-profile';

@Injectable({
  providedIn: 'root',
})
export class SkinAnalysisService {
  /**
   * Cuestionario funcional propuesto. Las opciones no incluyen puntuación
   * hasta que el algoritmo sea aprobado como decisión de producto.
   */
  readonly questions: ReadonlyArray<SkinAnalysisQuestion> = [
    {
      id: 'unprotected-sun-reaction',
      prompt:
        '¿Qué suele pasar con tu piel cuando te expones al sol sin protección?',
      helpText:
        'Piensa en cambios como enrojecimiento, ardor, sensibilidad u oscurecimiento.',
      options: [
        {
          id: 'burns-always-no-darkening',
          label:
            'Se irrita o quema siempre y no se oscurece.',
        },
        {
          id: 'burns-easily-little-darkening',
          label:
            'Se irrita o quema con facilidad y se oscurece muy poco.',
        },
        {
          id: 'burns-sometimes-gradual-darkening',
          label:
            'A veces se irrita o quema y después se oscurece gradualmente.',
        },
        {
          id: 'burns-rarely-darkens',
          label:
            'Rara vez se irrita o quema y suele oscurecerse.',
        },
        {
          id: 'burns-hardly-ever-darkens-easily',
          label:
            'Casi nunca se irrita o quema y se oscurece con facilidad.',
        },
        {
          id: 'no-noticed-burning-darkens-deeply',
          label:
            'No he notado irritación o quemadura y se oscurece intensamente.',
        },
      ],
    },
    {
      id: 'tanning-ease',
      prompt:
        '¿Con qué facilidad tu piel se broncea o se vuelve más oscura?',
      options: [
        {
          id: 'never-tans',
          label: 'No se broncea ni se vuelve más oscura.',
        },
        {
          id: 'tans-with-great-difficulty',
          label: 'Lo hace con mucha dificultad.',
        },
        {
          id: 'tans-lightly',
          label: 'Lo hace ligeramente y de forma gradual.',
        },
        {
          id: 'tans-moderately',
          label: 'Lo hace de forma moderada.',
        },
        {
          id: 'tans-easily',
          label: 'Lo hace con facilidad.',
        },
        {
          id: 'tans-very-easily',
          label: 'Lo hace con mucha facilidad e intensidad.',
        },
      ],
    },
    {
      id: 'natural-skin-tone',
      prompt:
        '¿Cómo describirías el tono natural de tu piel en una zona poco expuesta al sol?',
      helpText:
        'Por ejemplo, la parte interna del brazo. No consideres un bronceado reciente.',
      options: [
        {
          id: 'very-light',
          label: 'Muy claro.',
        },
        {
          id: 'light',
          label: 'Claro.',
        },
        {
          id: 'light-medium',
          label: 'Claro a intermedio.',
        },
        {
          id: 'medium',
          label: 'Intermedio.',
        },
        {
          id: 'dark',
          label: 'Oscuro.',
        },
        {
          id: 'very-dark',
          label: 'Muy oscuro.',
        },
      ],
    },
    {
      id: 'natural-freckles',
      prompt:
        '¿Con qué frecuencia aparecen pecas de forma natural en tu piel?',
      options: [
        {
          id: 'very-many-freckles',
          label: 'Tengo muchas.',
        },
        {
          id: 'many-freckles',
          label: 'Tengo bastantes.',
        },
        {
          id: 'some-freckles',
          label: 'Tengo algunas.',
        },
        {
          id: 'few-freckles',
          label: 'Tengo pocas.',
        },
        {
          id: 'very-few-freckles',
          label: 'Tengo muy pocas.',
        },
        {
          id: 'no-freckles',
          label: 'No tengo pecas de forma natural.',
        },
      ],
    },
    {
      id: 'repeated-exposure-reaction',
      prompt:
        '¿Cómo cambia normalmente tu piel después de varias exposiciones al sol?',
      options: [
        {
          id: 'repeated-burning-no-darkening',
          label:
            'Sigue irritándose o quemándose y no se oscurece.',
        },
        {
          id: 'mostly-burning-minimal-darkening',
          label:
            'Se irrita con frecuencia y apenas se oscurece.',
        },
        {
          id: 'burns-then-light-darkening',
          label:
            'Puede irritarse y después se oscurece ligeramente.',
        },
        {
          id: 'gradual-stable-darkening',
          label:
            'Se oscurece de forma gradual y estable.',
        },
        {
          id: 'easy-lasting-darkening',
          label:
            'Se oscurece con facilidad y el cambio suele durar.',
        },
        {
          id: 'deep-darkening-no-noticed-burning',
          label:
            'Se oscurece intensamente sin que haya notado irritación o quemadura.',
        },
      ],
    },
  ];

  isComplete(
    answers: SkinAnalysisAnswers,
  ): boolean {
    return this.questions.every(
      (question) => {
        const answer = answers[question.id];

        return question.options.some(
          (option) => option.id === answer,
        );
      },
    );
  }

}
