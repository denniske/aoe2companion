import { Fragment } from 'react';
import Countdown from 'react-countdown';
import { useTranslation } from '@app/helper/translate';

export const EndDateCountdown: React.FC<{ endDate: Date; onComplete?: () => void; className?: string }> = ({ endDate, onComplete, className }) => {
    const getTranslation = useTranslation();
    return (
        <Countdown
            date={endDate}
            onComplete={onComplete}
            renderer={({ days, hours, minutes, seconds, completed }) => {
                return (
                    <div className={className}>
                        {completed ? (
                            <p className="text-2xl font-bold text-center">
                                {getTranslation('redbull.overlay.ended')}
                                <span className="text-sm text-center block">{getTranslation('redbull.overlay.endedNote')}</span>
                            </p>
                        ) : (
                            <>
                                <div className="font-bold">{getTranslation('redbull.overlay.endsIn')}</div>
                                <div className="flex justify-center text-center">
                                    {(days > 0
                                        ? [
                                              ['redbull.overlay.unitDay', days],
                                              ['redbull.overlay.unitHrs', hours],
                                              ['redbull.overlay.unitMin', minutes],
                                              ['redbull.overlay.unitSec', seconds],
                                          ]
                                        : [
                                              ['redbull.overlay.unitHrs', hours],
                                              ['redbull.overlay.unitMin', minutes],
                                              ['redbull.overlay.unitSec', seconds],
                                          ]
                                    ).map(([labelKey, seg], index) => (
                                        <Fragment key={labelKey}>
                                            {index !== 0 && <div className="w-8 text-2xl font-bold">:</div>}
                                            <div>
                                                <div className="text-2xl font-bold leading-tight">{seg.toString().padStart(2, '0')}</div>
                                                <div className="text-sm">{getTranslation(labelKey as any)}</div>
                                            </div>
                                        </Fragment>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                );
            }}
        />
    );
};
