export type Status = 'qualified' | 'major-advantage' | 'minor-advantage' | 'none';

export const statuses: Record<
    Status,
    {
        color: string;
        titleKey?: string;
        descKey?: string;
        minPlace: number;
        maxPlace: number;
        isHidden?: true;
    }
> = {
    qualified: {
        color: '#F6EAD3',
        minPlace: 1,
        maxPlace: 4,
        titleKey: 'redbull.overlay.status.qualified.title',
        descKey: 'redbull.overlay.status.qualified.desc',
    },
    'major-advantage': {
        color: '#CD2458',
        minPlace: 5,
        maxPlace: 8,
        titleKey: 'redbull.overlay.status.major.title',
        descKey: 'redbull.overlay.status.major.desc',
    },
    'minor-advantage': {
        color: '#0C3E5E',
        minPlace: 9,
        maxPlace: 12,
        titleKey: 'redbull.overlay.status.minor.title',
        descKey: 'redbull.overlay.status.minor.desc',
    },
    none: {
        color: 'transparent',
        minPlace: 13,
        maxPlace: Infinity,
        isHidden: true,
    },
};
