'use client';

import { useEffect, useRef, useState } from 'react';
import { Trans } from 'react-i18next';
import { useFormContext } from './context/FormContext';
import { useTranslation } from '../i18n/i18n-client';
import PreviousAnswersSummary from './ui/PreviousAnswersSummary';
import ReactionCategory from './ui/ReactionCategory';
import HelpfulnessRating from './ui/HelpfulnessRating';
import StepNavigation from './ui/StepNavigation';
import Button from './ui/Button';
import { HELPFULNESS_TYPES } from '../utils/networkAnalysis';

/*
 * Reaktionsseite in drei Schritten:
 *   1. Aktuelle Reaktionen sammeln      → currentReactions (+ Häufigkeit)
 *   2. Reaktionen einordnen             → reactionHelpfulness
 *   3. Neue hilfreiche Reaktionen finden → newReactions (+ Häufigkeit)
 */
export default function Step5() {
    const { formData, updateFormData, nextStep } = useFormContext();
    const { t } = useTranslation();

    const currentReactions = formData.currentReactions || [];
    const helpfulness = formData.reactionHelpfulness || {};

    const handleSubmit = (e) => {
        e.preventDefault();
        nextStep();
    };

    // The parts appear one after the other: part 2 once the person confirms with
    // "Alle Reaktionen erfasst", part 3 once every reaction is classified. Part 3 itself is optional.
    // When the page is opened again with classifications already made, part 1 counts as confirmed.
    const [part1Confirmed, setPart1Confirmed] = useState(() =>
        currentReactions.some((reaction) => helpfulness[reaction])
    );
    const [scrollToPart2, setScrollToPart2] = useState(false);
    const part2Ref = useRef(null);

    // Without any reaction there is nothing to confirm: hide part 2 again
    useEffect(() => {
        if (currentReactions.length === 0) setPart1Confirmed(false);
    }, [currentReactions.length]);

    // After the button click, bring part 2 into view
    useEffect(() => {
        if (scrollToPart2 && part2Ref.current) {
            part2Ref.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
            setScrollToPart2(false);
        }
    }, [scrollToPart2]);

    const confirmPart1 = () => {
        setPart1Confirmed(true);
        setScrollToPart2(true);
    };

    const part1Done = currentReactions.length > 0 && part1Confirmed;
    const part2Done = part1Done && currentReactions.every((reaction) => helpfulness[reaction]);

    const canSubmit = () => part2Done;

    const setHelpfulness = (reaction, type) => {
        updateFormData('reactionHelpfulness', { ...helpfulness, [reaction]: type });
    };

    // Removing a current reaction also removes its classification
    const removeHelpfulness = (reaction) => {
        const next = { ...helpfulness };
        delete next[reaction];
        updateFormData('reactionHelpfulness', next);
    };

    // textKey may contain <strong>…</strong>
    const intro = (textKey, questionLabel, question) => (
        <>
            <p className="mb-3">
                <Trans i18nKey={textKey} components={{ strong: <strong /> }} />
            </p>
            <p className="font-medium">
                <span className="font-bold">{questionLabel}</span> {question}
            </p>
        </>
    );

    return (
        <>
            <PreviousAnswersSummary
                formData={formData}
                includeSteps={['situation', 'gedanken', 'gefuehle', 'koerper']}
                currentStep={7} // Force to show all previous steps by setting higher step number
            />

            <h2 className="text-2xl font-bold mb-6 text-center">{t('step5.title')}</h2>
            <p className="text-lg text-gray-700 mb-6 text-center">{t('step5.infoTitle')}</p>

            <form onSubmit={handleSubmit}>
                {/* Schritt 1: Aktuelle Reaktionen sammeln */}
                <ReactionCategory
                    category="currentReactions"
                    label={t('step5.part1Title')}
                    infoText={intro('step5.part1Intro', t('step5.part1QuestionLabel'), t('step5.part1Question'))}
                    intensityLabel={t('step5.intensityLabel')}
                    maxLabel={t('connections.maxIntensityV2')}
                    example={t('step5.part1Example')}
                    formData={formData}
                    updateFormData={updateFormData}
                    maxItems={5}
                    placeholder={t('step5.part1Placeholder')}
                    showReactionIntensity={true}
                    checkCrossCategoryDuplicates={true}
                    crossCategoryCheck={['newReactions']}
                    onRemove={removeHelpfulness}
                />

                {currentReactions.length > 0 && !part1Confirmed && (
                    <div className="mb-6">
                        <Button type="button" variant="primary" onClick={confirmPart1} className="px-6 py-3">
                            {t('step5.part1Done')}
                        </Button>
                    </div>
                )}

                {/* Schritt 2: Reaktionen einordnen – erscheint nach Klick auf "Alle Reaktionen erfasst" */}
                {part1Done && (
                <section className="mb-6 reveal-section" ref={part2Ref}>
                    <hr className="my-8 border-gray-200" />
                    <h3 className="text-xl font-bold mb-2">{t('step5.part2Title')}</h3>
                    <p className="mb-3">{t('step5.part2Intro')}</p>
                    <ul className="mb-4 space-y-1 list-disc pl-5">
                        {HELPFULNESS_TYPES.map((type) => (
                            <li key={type}>
                                <span className="font-bold">{t(`step5.helpfulness.${type}`)}:</span>{' '}
                                {t(`step5.helpfulnessDesc.${type}`)}
                            </li>
                        ))}
                    </ul>
                    <div className="text-gray-600 italic mb-4">
                        <p>{t('step5.part2ExamplesLabel')}</p>
                        <ul className="list-disc pl-5">
                            {HELPFULNESS_TYPES.map((type) => (
                                <li key={type}>
                                    {t(`step5.helpfulness.${type}`)}: {t(`step5.part2Examples.${type}`)}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <HelpfulnessRating
                        reactions={currentReactions}
                        values={helpfulness}
                        onChange={setHelpfulness}
                        emptyText={t('step5.part2Empty')}
                    />
                </section>
                )}

                {/* Schritt 3: Neue hilfreiche Reaktionen finden – erscheint, sobald alle Reaktionen eingeordnet sind */}
                {part2Done && (
                <div className="reveal-section">
                <hr className="my-8 border-gray-200" />
                <ReactionCategory
                    category="newReactions"
                    label={t('step5.part3Title')}
                    infoText={intro('step5.part3Intro', t('step5.part3QuestionLabel'), t('step5.part3Question'))}
                    intensityLabel={t('step5.intensityLabel')}
                    maxLabel={t('connections.maxIntensityV2')}
                    example={t('step5.part3Example')}
                    formData={formData}
                    updateFormData={updateFormData}
                    maxItems={3}
                    placeholder={t('step5.part3Placeholder')}
                    showReactionIntensity={true}
                    checkCrossCategoryDuplicates={true}
                    crossCategoryCheck={['currentReactions']}
                />
                </div>
                )}

                <StepNavigation
                    nextType="submit"
                    nextDisabled={!canSubmit()}
                />
            </form>
        </>
    );
}
