import { MarkCategory } from './types';

export const getMarkCategories = (totalMarks: number | ''): MarkCategory[] => {
    const total = typeof totalMarks === 'number' ? totalMarks : 0;

    if (total > 25) {
        return [
            { id: 'below_10', label: '10 & Below', test: (marks) => marks <= 10 },
            { id: 'between_11_20', label: 'Between 11-20', test: (marks) => marks > 10 && marks <= 20 },
            { id: 'between_21_32', label: 'Between 21-32', test: (marks) => marks > 20 && marks <= 32 },
            { id: 'between_33_44', label: 'Between 33-44', test: (marks) => marks > 32 && marks <= 44 },
            { id: 'above_44', label: 'Above 44', test: (marks) => marks > 44 },
        ];
    } else if (total > 20) { // This covers 21 to 25
        return [
            { id: 'below_10', label: '10 & Below', test: (marks) => marks <= 10 },
            { id: 'between_11_14', label: 'Between 11-14', test: (marks) => marks > 10 && marks <= 14 },
            { id: 'between_15_17', label: 'Between 15-17', test: (marks) => marks > 14 && marks <= 17 },
            { id: 'between_18_21', label: 'Between 18-21', test: (marks) => marks > 17 && marks <= 21 },
            { id: 'above_21', label: 'Above 21', test: (marks) => marks > 21 },
        ];
    } else { // 20 or less
        return [
            { id: 'below_10', label: '10 & Below', test: (marks) => marks <= 10 },
            { id: 'between_11_14', label: 'Between 11-14', test: (marks) => marks > 10 && marks <= 14 },
            { id: 'between_15_17', label: 'Between 15-17', test: (marks) => marks > 14 && marks <= 17 },
            { id: 'above_17', label: 'Above 17', test: (marks) => marks > 17 },
        ];
    }
};