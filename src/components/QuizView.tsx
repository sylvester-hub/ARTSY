import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { QUIZ_LEVELS } from '../data/quizzes';
import { evaluateQuiz, formatPersianTimer, toPersianDigits } from '../utils/gameLogic';
import { soundEngine } from '../utils/soundEngine';

interface QuizViewProps {
  level: number;
  onComplete: (level: number, passed: boolean) => void;
  onBackHome: () => void;
}

export function QuizView({ level, onComplete, onBackHome }: QuizViewProps) {
  const quizConfig = QUIZ_LEVELS.find((q) => q.level === level) ?? QUIZ_LEVELS[0];
  const [qIndex, setQIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(quizConfig.timeLimitSeconds);
  const [result, setResult] = useState<{
    correctCount: number;
    total: number;
    passed: boolean;
  } | null>(null);

  useEffect(() => {
    setQIndex(0);
    setAnswers({});
    setTimeLeft(quizConfig.timeLimitSeconds);
    setResult(null);
  }, [level, quizConfig.timeLimitSeconds]);

  useEffect(() => {
    if (result) return;
    const id = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [result]);

  useEffect(() => {
    if (timeLeft === 0 && !result) {
      const evaluated = evaluateQuiz(quizConfig.questions, answers, quizConfig.passScore);
      setResult(evaluated);
      onComplete(quizConfig.level, evaluated.passed);
    }
  }, [timeLeft, result, quizConfig, answers, onComplete]);

  const currentQuestion = quizConfig.questions[qIndex];
  const progressPct = ((qIndex + 1) / quizConfig.questions.length) * 100;

  const handleFinish = () => {
    const evaluated = evaluateQuiz(quizConfig.questions, answers, quizConfig.passScore);
    setResult(evaluated);
    onComplete(quizConfig.level, evaluated.passed);
  };

  if (result) {
    return (
      <div className="max-w-[540px] mx-auto px-4 pt-8 pb-12">
        <div
          data-testid="quiz-result-card"
          className="bg-[#EFE4C4] border-2 border-[#9D9676] rounded-[28px] p-8 text-center shadow-lg"
        >
          <div className="text-5xl mb-3">{result.passed ? '🏆' : '🎨'}</div>
          <h2 className="text-2xl font-black text-[#3E352B] mb-2">
            {result.passed ? 'تبریک! آزمون با موفقیت سپری شد' : 'تلاش خوبی بود!'}
          </h2>
          <p className="text-base font-bold text-[#5E5242] mb-5">
            پاسخ صحیح: {toPersianDigits(result.correctCount)} از {toPersianDigits(result.total)}
          </p>

          {result.passed && quizConfig.level < 4 && (
            <div className="bg-[#D6D4AD] border border-[#969873] rounded-2xl py-3 px-4 mb-5 font-extrabold text-sm text-[#3E352B]">
              مرحله {toPersianDigits(quizConfig.level + 1)} برای شما باز شد!
            </div>
          )}

          <div className="text-right space-y-2.5 mb-6 max-h-60 overflow-y-auto pr-1">
            {quizConfig.questions.map((q, idx) => {
              const userPick = answers[idx];
              const isOk = userPick === q.correctIndex;
              return (
                <div
                  key={q.id}
                  className={`p-3 rounded-xl border text-xs ${
                    isOk
                      ? 'bg-[#D6E5C8] border-[#789D68] text-[#28471C]'
                      : 'bg-[#EED1CA] border-[#C57D71] text-[#662319]'
                  }`}
                >
                  <div className="font-extrabold mb-1">
                    {toPersianDigits(idx + 1)}. {q.options[q.correctIndex]}
                  </div>
                  <div>{q.explanation}</div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                setQIndex(0);
                setAnswers({});
                setTimeLeft(quizConfig.timeLimitSeconds);
                setResult(null);
              }}
              className="px-6 py-2.5 rounded-full bg-[#D9CEB2] border border-[#9D9676] text-sm font-bold text-[#3E352B] hover:bg-[#CDC0A0]"
            >
              تکرار آزمون
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playTap();
                onBackHome();
              }}
              style={{ backgroundColor: 'var(--ui-btn-bg)', color: 'var(--ui-btn-text)' }}
              className="px-7 py-2.5 rounded-full text-sm font-bold"
            >
              بازگشت به خانه
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[740px] mx-auto px-4 pt-4 pb-10">
      {/* Top Question Counter & Timer + Progress Bar matching page_quiz_6006d98b.jpg */}
      <div className="mb-6">
        <div className="flex items-center justify-between text-base font-extrabold text-[#5E5242] mb-2">
          <span className="tabular-nums">
            سوال {toPersianDigits(qIndex + 1)} از {toPersianDigits(quizConfig.questions.length)}
          </span>
          <span className="flex items-center gap-1.5 tabular-nums" dir="ltr">
            <Clock className="w-5 h-5" />
            <span>{formatPersianTimer(timeLeft)}</span>
          </span>
        </div>
        <div className="w-full h-3.5 rounded-full bg-[#CFC3A4] border border-[#A89C7C] overflow-hidden">
          <div
            className="h-full bg-[#776B53] rounded-full transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Question Prompt */}
      <h2 className="text-center text-xl sm:text-2xl font-black text-[#4E4436] mb-5">
        {currentQuestion.prompt}
      </h2>

      {/* Framed Artwork Image */}
      {currentQuestion.crop ? (
        <div className="max-w-[540px] mx-auto mb-7 rounded-[14px] border-2 border-[#C7BA97] bg-[#EFE4C4] p-2 shadow-sm">
          <div className="w-full h-[250px] sm:h-[310px] rounded-[10px] overflow-hidden">
            <img
              src={currentQuestion.image}
              alt="تصویر سوال آزمون"
              style={{
                transform: `scale(${currentQuestion.crop.scale})`,
                transformOrigin: `${currentQuestion.crop.posX}% ${currentQuestion.crop.posY}%`
              }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      ) : (
        <div className="flex justify-center mb-7">
          <div className="inline-flex rounded-[14px] border-2 border-[#C7BA97] bg-[#EFE4C4] p-2 shadow-sm max-w-[540px]">
            <img
              src={currentQuestion.image}
              alt="تصویر سوال آزمون"
              className="block max-w-full max-h-[290px] sm:max-h-[340px] w-auto h-auto rounded-[10px]"
            />
          </div>
        </div>
      )}

      {/* 4 Pill Radio Option Buttons in 2x2 Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-[660px] mx-auto mb-8">
        {currentQuestion.options.map((opt, idx) => {
          const isSelected = answers[qIndex] === idx;
          return (
            <button
              key={opt}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => {
                soundEngine.playTap();
                setAnswers((prev) => ({ ...prev, [qIndex]: idx }));
              }}
              className={`h-12 px-5 rounded-full border flex items-center justify-between text-base font-bold transition-all ${
                isSelected
                  ? 'bg-[#D6CCB0] border-[#8D8065] text-[#3E352B] shadow-xs'
                  : 'bg-[#F3E7C7] border-[#9D9676] text-[#4D4438] hover:bg-[#EAE0BE]'
              }`}
            >
              <span className="flex-1 text-center">{opt}</span>
              <span
                className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                  isSelected ? 'border-[#8D8065] bg-[#9E9276]' : 'border-[#9D9676] bg-transparent'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Bottom Prev / Next Buttons matching page_quiz_6006d98b.jpg */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            if (qIndex > 0) {
              soundEngine.playTap();
              setQIndex((i) => i - 1);
            }
          }}
          disabled={qIndex === 0}
          className="px-7 py-2.5 rounded-full bg-[#D9CEB2] border border-[#A89B7C] text-sm font-extrabold text-[#4D4438] hover:bg-[#CEC0A0] disabled:opacity-45 disabled:cursor-not-allowed flex items-center gap-2"
        >
          <span>سوال قبل</span>
          <span aria-hidden="true">→</span>
        </button>

        <button
          type="button"
          onClick={() => {
            soundEngine.playTap();
            if (qIndex < quizConfig.questions.length - 1) {
              setQIndex((i) => i + 1);
            } else {
              handleFinish();
            }
          }}
          className="px-7 py-2.5 rounded-full bg-[#D9CEB2] border border-[#A89B7C] text-sm font-extrabold text-[#4D4438] hover:bg-[#CEC0A0] flex items-center gap-2"
        >
          <span aria-hidden="true">←</span>
          <span>{qIndex === quizConfig.questions.length - 1 ? 'ثبت نهایی' : 'سوال بعد'}</span>
        </button>
      </div>
    </div>
  );
}
