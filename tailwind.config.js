/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        './resources/**/*.blade.php',
        './resources/**/*.js',
        './resources/**/*.jsx',
        './resources/**/*.ts',
        './resources/**/*.tsx',
    ],

    theme: {
        extend: {
            colors: {
                core: {
                    50: '#F3F7FB',
                    100: '#E4EDF7',
                    200: '#C6D9EE',
                    300: '#9EBEE1',
                    400: '#6F9ED1',
                    500: '#3F7FC1', // principal
                    600: '#3267A0',
                    700: '#29537F',
                    800: '#224463',
                    900: '#1C354B',
                },

                ok: {
                    50: '#F2FBF7',
                    100: '#E0F5EC',
                    200: '#B9E8D6',
                    300: '#86D7BB',
                    400: '#4FC09A',
                    500: '#2E9E78',
                    600: '#23815F',
                    700: '#1D684D',
                    800: '#19553F',
                    900: '#123E2F',
                },

                warn: {
                    50: '#FFFBF2',
                    100: '#FEF2D9',
                    200: '#FDE2AE',
                    300: '#FBCF7D',
                    400: '#F7B84B',
                    500: '#E5961A',
                    600: '#C07612',
                    700: '#985B0F',
                    800: '#7A470F',
                    900: '#58330B',
                },

                fail: {
                    50: '#FEF4F3',
                    100: '#FDE5E2',
                    200: '#FACBC4',
                    300: '#F6A39A',
                    400: '#EE6D60',
                    500: '#D63A2F',
                    600: '#B12D25',
                    700: '#8C231D',
                    800: '#701C19',
                    900: '#4E1412',
                },

                base: {
                    50: '#F9FAFB',
                    100: '#F1F3F6',
                    200: '#E1E5EA',
                    300: '#C9CFD8',
                    400: '#9AA3B2',
                    500: '#6B7280',
                    600: '#4B5563',
                    700: '#374151',
                    800: '#1F2937',
                    900: '#111827',
                },
            },
        },
    },

    plugins: [require('daisyui')],
    daisyui: {
        themes: ['light', 'dark'],
    },
}
