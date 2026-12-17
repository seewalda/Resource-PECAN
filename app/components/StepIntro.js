'use client';

import { useState } from 'react';
import { Trans } from 'react-i18next';
import { useTranslation } from '../i18n/i18n-client';
import { useFormContext } from './context/FormContext';
import Button from './ui/Button';
import './billiard-ball.css';
import './billiard-table-intro.css';

// Ball positions in pixels of the reference image Bild_1_Billard_Table.png (620 x 555)
const TABLE_W = 620;
const TABLE_H = 555;

const BALLS = [
    { id: 'blamiere', color: 'intro-orange', x: 285, y: 118, group: 'problem', labelWidth: '17cqw' },
    { id: 'angst', color: 'intro-blue', x: 350, y: 128, group: 'problem', labelWidth: '12cqw' },
    { id: 'herzklopfen', color: 'intro-red', x: 430, y: 138, group: 'problem', labelWidth: '17cqw' },
    { id: 'beduerfnisse', color: 'intro-pink', x: 124, y: 319, group: 'resource', labelWidth: '22cqw' },
    { id: 'referat', color: 'intro-purple', x: 288, y: 319, group: 'resource', labelWidth: '30cqw' },
    { id: 'gedanken', color: 'intro-cyan', x: 495, y: 319, group: 'resource', labelWidth: '28cqw' },
];

const KEY_BALL = 'referat';
const LAST_PHASE = 5;

function ballState(ball, phase) {
    const visible = ball.group === 'problem' ? phase >= 1 : phase >= 2;
    const focusPhase = phase === 3 || phase === 4;
    return {
        visible,
        highlighted: ball.id === KEY_BALL && focusPhase,
        dimmed: ball.id !== KEY_BALL && ball.group === 'resource' && focusPhase,
    };
}

export default function StepIntro() {
    const { t } = useTranslation();
    const { nextStep } = useFormContext();
    const [phase, setPhase] = useState(1);

    const pos = (x, y) => ({ left: `${(x / TABLE_W) * 100}%`, top: `${(y / TABLE_H) * 100}%` });

    return (
        <>
            <div className="text-center mb-8">
                <h1 className="text-3xl font-bold text-gray-800 mb-4">
                    {t('stepIntro.title')}
                </h1>
            </div>

            <div className="bg-white p-6 sm:p-8 rounded-xl border border-gray-200 mb-8">
                <div className="intro-table" role="img" aria-label={t('stepIntro.tableAlt')}>
                    <div className="intro-table__cloth" />

                    <svg
                        className="intro-table__svg"
                        viewBox={`0 0 ${TABLE_W} ${TABLE_H}`}
                        aria-hidden="true"
                    >
                        <defs>
                            <marker
                                id="intro-arrowhead"
                                viewBox="0 0 10 10"
                                refX="8"
                                refY="5"
                                markerWidth="6"
                                markerHeight="6"
                                orient="auto-start-reverse"
                            >
                                <path d="M0,0 L10,5 L0,10 z" fill="hsl(55 100% 80%)" />
                            </marker>
                        </defs>

                        <g className={`intro-arrows ${phase >= 3 ? 'is-visible' : ''}`}
                            stroke="hsl(55 100% 80%)" strokeWidth="3" strokeDasharray="7 6"
                            strokeLinecap="round" fill="none" markerEnd="url(#intro-arrowhead)">
                            <line x1="286" y1="220" x2="285" y2="152" />
                            <line x1="298" y1="220" x2="344" y2="160" />
                            <line x1="310" y1="222" x2="416" y2="168" />
                        </g>

                        <line
                            className={`intro-aim ${phase >= 4 ? 'is-visible' : ''}`}
                            x1="271" y1="367" x2="284" y2="347"
                            stroke="#fff" strokeWidth="3" strokeDasharray="1 6" strokeLinecap="round"
                        />

                        <g className={`intro-cue ${phase >= 4 ? 'is-visible' : ''}`} strokeLinecap="round">
                            <line x1="261" y1="400" x2="211" y2="548" stroke="#8a5a2b" strokeWidth="8" />
                            <line x1="261" y1="400" x2="257" y2="411" stroke="#f1e7d0" strokeWidth="8" />
                        </g>
                    </svg>

                    <div className="intro-table__layer">
                        {BALLS.map((ball, i) => {
                            const s = ballState(ball, phase);
                            return (
                                <div
                                    key={ball.id}
                                    className={[
                                        'intro-ball',
                                        s.visible && 'is-visible',
                                        s.highlighted && 'is-highlighted',
                                        s.dimmed && 'is-dimmed',
                                    ].filter(Boolean).join(' ')}
                                    style={{ ...pos(ball.x, ball.y), transitionDelay: s.visible ? `${(i % 3) * 180}ms` : '0ms' }}
                                >
                                    <span className="intro-ball__label" style={{ width: ball.labelWidth }}>
                                        {t(`stepIntro.balls.${ball.id}`)}
                                    </span>
                                    <div className="billiard-ball" data-snooker={ball.color} />
                                </div>
                            );
                        })}

                        <div
                            className={`intro-ball intro-ball--cue ${phase >= 4 ? 'is-visible' : ''}`}
                            style={pos(267, 381)}
                        >
                            <div className="billiard-ball" />
                        </div>
                    </div>
                </div>

                <ol className="mt-8 space-y-4" aria-live="polite">
                    {Array.from({ length: phase }, (_, i) => i + 1).map((n) => (
                        <li
                            key={n}
                            className={`intro-paragraph flex items-start gap-3 ${n === phase ? 'text-gray-800' : 'text-gray-400'}`}
                        >
                            <span
                                className={`flex-shrink-0 w-6 h-6 mt-0.5 rounded-full text-xs font-bold flex items-center justify-center ${n === phase ? 'bg-[#3b8bbe] text-white' : 'bg-gray-200 text-gray-500'}`}
                            >
                                {n}
                            </span>
                            <span>
                                <Trans
                                    i18nKey={`stepIntro.point${n}`}
                                    components={{ strong: <strong className="font-semibold" /> }}
                                />
                            </span>
                        </li>
                    ))}
                </ol>
            </div>

            <div className="flex justify-center gap-4">
                {phase > 1 && (
                    <Button
                        onClick={() => setPhase((p) => p - 1)}
                        className="px-8 py-3 text-lg"
                        variant="secondary"
                    >
                        {t('stepIntro.prevPart')}
                    </Button>
                )}
                {phase < LAST_PHASE ? (
                    <Button
                        onClick={() => setPhase((p) => p + 1)}
                        className="px-8 py-3 text-lg"
                        variant="primary"
                    >
                        {t('stepIntro.nextPart')}
                    </Button>
                ) : (
                    <Button
                        onClick={nextStep}
                        className="px-8 py-3 text-lg"
                        variant="primary"
                    >
                        {t('common.next')}
                    </Button>
                )}
            </div>
        </>
    );
}
