
import React, { useState, useMemo, useEffect } from 'react';
import '../src/App.css'
// --- Self-contained Number to Words Implementation ---
// This code replaces the external 'number-to-words' library.

const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

const numToWords = (num) => {
    if (num === 0) return 'zero';
    if (num < 20) return ones[num];
    const digit = num % 10;
    if (num < 100) {
        return tens[Math.floor(num / 10)] + (digit ? ' ' + ones[digit] : '');
    }
    // This implementation is simplified and doesn't handle numbers > 99,
    // as it's only needed for parts of the year.
    return '';
};

// A simple ordinal converter for days of the month (1-31)
const toWordsOrdinal = (num) => {
    const ordinals = [
        "First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth",
        "Eleventh", "Twelfth", "Thirteenth", "Fourteenth", "Fifteenth", "Sixteenth", "Seventeenth", "Eighteenth", "Nineteenth", "Twentieth",
        "Twenty First", "Twenty Second", "Twenty Third", "Twenty Fourth", "Twenty Fifth", "Twenty Sixth", "Twenty Seventh", "Twenty Eighth", "Twenty Ninth", "Thirtieth", "Thirty First"
    ];
    if (num > 0 && num <= 31) {
        return ordinals[num - 1];
    }
    // Fallback for invalid day numbers, though validation should prevent this.
    return num + 'th';
};


// --- Helper Functions ---

// Capitalizes the first letter of every word in a string
const capitalize = (s) => {
    if (typeof s !== 'string' || s.length === 0) return '';
    return s.split(' ').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
};

// Custom function to convert the year to the "Nineteen Hundred and Ninety Eight" format
const convertYearToWords = (year) => {
    const yearStr = String(year);
    if (yearStr.length !== 4) {
        // Fallback for non-4-digit years
        return capitalize(numToWords(year));
    }

    const firstTwo = parseInt(yearStr.substring(0, 2), 10);
    const lastTwo = parseInt(yearStr.substring(2, 4), 10);

    if (year % 1000 === 0) {
        return `${capitalize(numToWords(year/1000))} Thousand`;
    }

    if (year % 100 === 0) {
        return `${capitalize(numToWords(firstTwo))} Hundred`;
    }

    if (year > 2000 && year < 2010) {
           return `Two Thousand And ${capitalize(numToWords(lastTwo))}`;
    }

    if (year >= 2000) {
        return `Two Thousand And ${capitalize(numToWords(lastTwo))}`;
    }

    // e.g., 1998 -> "Nineteen Hundred And Ninety Eight"
    return `${capitalize(numToWords(firstTwo))} Hundred And ${capitalize(numToWords(lastTwo))}`;
};

// --- Main App Component ---

export default function App() {
    // State to hold the date input from the user/backend
    const [dateInput, setDateInput] = useState('');
    // State to simulate data coming from a backend
    const [backendDate, setBackendDate] = useState(null);
    // State to manage loading status
    const [isLoading, setIsLoading] = useState(true);
    // State for error messages
    const [error, setError] = useState('');

    // Simulate fetching date from a backend on component mount
    useEffect(() => {
        setIsLoading(true);
        // Simulate a network request delay
        const fetchDateFromBackend = async () => {
            await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate 1.5 second delay
            // This is where you would typically make an actual API call, e.g.:
            // const response = await fetch('/api/getDate');
            // const data = await response.json();
            // setBackendDate(data.date);

            // For demonstration, we'll hardcode a date
            setBackendDate('15/07/2024'); // Example date from backend
            setIsLoading(false);
        };

        fetchDateFromBackend();
    }, []); // Run once on component mount

    // Update dateInput when backendDate is available
    useEffect(() => {
        if (backendDate) {
            setDateInput(backendDate);
        }
    }, [backendDate]);

    const convertedDate = useMemo(() => {
        if (!dateInput) {
            return null; // Don't process if input is empty
        }

        // Regex to validate dd/mm/yyyy format
        if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dateInput)) {
            setError('Please use dd/mm/yyyy format.');
            return null;
        }

        const parts = dateInput.split('/');
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10);
        const year = parseInt(parts[2], 10);

        // Basic date validation
        if (month < 1 || month > 12 || day < 1 || day > 31) {
            setError('Invalid day or month.');
            return null;
        }

        const dateObj = new Date(year, month - 1, day);

        // Check if the constructed date is valid (e.g., handles 31/02/1998)
        if (dateObj.getFullYear() !== year || dateObj.getMonth() + 1 !== month || dateObj.getDate() !== day) {
            setError('Invalid date. Please check the day for the given month.');
            return null;
        }

        setError(''); // Clear previous errors

        try {
            // 1. Convert Day to Ordinal Word (e.g., 3 -> "Third")
            const dayInWords = toWordsOrdinal(day);

            // 2. Get Full Month Name (e.g., 1 -> "February")
            const monthInWords = dateObj.toLocaleString('en-US', { month: 'long' });

            // 3. Convert Year using our custom function
            const yearInWords = convertYearToWords(year);

            return `${dayInWords} ${monthInWords} ${yearInWords}`;
        } catch (e) {
            setError('Could not convert the date.');
            console.error(e);
            return null;
        }

    }, [dateInput]);

    return (
        <div className="bg-slate-900 min-h-screen flex items-center justify-center font-sans text-white p-4">
            <div className="w-full max-w-md mx-auto bg-slate-800 rounded-2xl shadow-2xl p-8 border border-slate-700">
                <h1 className="text-3xl font-bold text-cyan-400 mb-2 text-center">Date to Words Converter</h1>
                <p className="text-slate-400 mb-6 text-center">Enter a date to see it written out in full.</p>

                <div className="mb-4">
                    <label htmlFor="date-input" className="block text-sm font-medium text-slate-300 mb-2">
                        Enter Date (dd/mm/yyyy)
                    </label>
                    <input
                        id="date-input"
                        type="text"
                        value={dateInput}
                        onChange={(e) => setDateInput(e.target.value)}
                        placeholder="e.g., 03/02/1998"
                        className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition duration-200"
                        disabled={isLoading} // Disable input while loading
                    />
                </div>

                <div className="bg-slate-900/50 rounded-lg p-6 min-h-[100px] flex items-center justify-center text-center border border-slate-700">
                    {isLoading ? (
                        <p className="text-blue-400 font-medium animate-pulse">Fetching date from backend...</p>
                    ) : error ? (
                        <p className="text-red-400 font-medium">{error}</p>
                    ) : (
                        <p className="text-xl font-semibold text-green-400 leading-relaxed">
                            {convertedDate}
                        </p>
                    )}
                </div>
                <footer className="text-center mt-6 text-xs text-slate-500">
                    <p>Self-contained date conversion logic.</p>
                </footer>
            </div>
        </div>
    );
}

