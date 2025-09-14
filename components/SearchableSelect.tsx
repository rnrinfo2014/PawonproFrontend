import React, { useState, useEffect, useRef, useCallback } from 'react';
import { CloseIcon } from '../constants/icons';

export interface SearchableOption {
    value: string | number;
    label: string;
}

interface SearchableSelectProps {
    placeholder?: string;
    value: SearchableOption | null;
    onSearch: (query: string) => Promise<SearchableOption[]>;
    onChange: (option: SearchableOption | null) => void;
    onCreateNew?: (inputValue: string) => void;
    disabled?: boolean;
}

const SearchableSelect: React.FC<SearchableSelectProps> = ({
    placeholder = "Search...",
    value,
    onSearch,
    onChange,
    onCreateNew,
    disabled = false
}) => {
    const [inputValue, setInputValue] = useState('');
    const [options, setOptions] = useState<SearchableOption[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const debounce = <F extends (...args: any[]) => any>(func: F, delay: number) => {
        let timeoutId: ReturnType<typeof setTimeout>;
        return (...args: Parameters<F>): ReturnType<F> => {
            return new Promise((resolve) => {
                clearTimeout(timeoutId);
                timeoutId = setTimeout(() => resolve(func(...args)), delay);
            }) as ReturnType<F>;
        };
    };

    const debouncedSearch = useCallback(debounce(onSearch, 300), [onSearch]);

    useEffect(() => {
        if (inputValue.length > 1 && (!value || inputValue !== value.label)) {
            setIsLoading(true);
            debouncedSearch(inputValue).then(results => {
                setOptions(results);
                setIsLoading(false);
                setActiveIndex(-1);
            });
        } else {
            setOptions([]);
        }
    }, [inputValue, debouncedSearch, value]);
    
     useEffect(() => {
        if (value) {
            setInputValue(value.label);
        } else {
            setInputValue('');
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleSelectOption = (option: SearchableOption) => {
        onChange(option);
        setInputValue(option.label);
        setIsOpen(false);
    };

    const handleClear = () => {
        onChange(null);
        setInputValue('');
        inputRef.current?.focus();
    };
    
    const handleKeyDown = (e: React.KeyboardEvent) => {
        const hasCreateNew = onCreateNew && inputValue.length > 1;
        const totalOptions = options.length + (hasCreateNew ? 1 : 0);

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setActiveIndex(prev => (prev < totalOptions - 1 ? prev + 1 : prev));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActiveIndex(prev => (prev > 0 ? prev - 1 : 0));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            if (activeIndex >= 0 && activeIndex < options.length) {
                handleSelectOption(options[activeIndex]);
            } else if (hasCreateNew && activeIndex === options.length) {
                 onCreateNew(inputValue);
                 setIsOpen(false);
            }
        } else if (e.key === 'Escape') {
            setIsOpen(false);
        }
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <div className="relative">
                <input
                    ref={inputRef}
                    type="text"
                    value={inputValue}
                    onChange={e => {
                        setInputValue(e.target.value);
                        setIsOpen(true);
                        if(value) onChange(null); 
                    }}
                    onFocus={() => setIsOpen(true)}
                    onKeyDown={handleKeyDown}
                    placeholder={placeholder}
                    disabled={disabled}
                    className="w-full px-4 py-3 pr-10 text-navy-700 bg-lightPrimary border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 dark:bg-navy-900 dark:border-navy-700 dark:text-white disabled:opacity-50"
                />
                {value && !disabled && (
                    <button onClick={handleClear} className="absolute inset-y-0 right-2 flex items-center p-1 text-gray-400 hover:text-gray-600">
                        <CloseIcon className="h-4 w-4" />
                    </button>
                )}
            </div>
            {isOpen && (
                <div className="absolute z-20 w-full mt-1 bg-white dark:bg-navy-800 border border-gray-200 dark:border-navy-700 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                     {isLoading ? (
                        <div className="px-4 py-2 text-gray-500">Loading...</div>
                    ) : (
                        <>
                            {options.map((option, index) => (
                                <div
                                    key={option.value}
                                    onClick={() => handleSelectOption(option)}
                                    onMouseEnter={() => setActiveIndex(index)}
                                    className={`px-4 py-2 cursor-pointer ${
                                        index === activeIndex ? 'bg-brand-50 dark:bg-navy-700' : 'hover:bg-gray-100 dark:hover:bg-navy-600'
                                    }`}
                                >
                                    {option.label}
                                </div>
                            ))}
                            {onCreateNew && (
                                <div
                                    onClick={() => {
                                        if (inputValue.length > 0) {
                                            onCreateNew(inputValue);
                                            setIsOpen(false);
                                        }
                                    }}
                                    onMouseEnter={() => setActiveIndex(options.length)}
                                    className={`px-4 py-2 cursor-pointer text-green-600 font-semibold ${
                                        options.length > 0 ? 'border-t border-gray-200 dark:border-navy-600' : ''
                                    } ${
                                        activeIndex === options.length ? 'bg-green-50 dark:bg-green-900' : 'hover:bg-green-50 dark:hover:bg-green-900'
                                    }`}
                                >
                                    + Create new "{inputValue}"
                                </div>
                            )}
                            {options.length === 0 && !onCreateNew && inputValue.length > 1 && (
                                <div className="px-4 py-2 text-gray-500">No results found.</div>
                            )}
                        </>
                    )}
                </div>
            )}
        </div>
    );
};

export default SearchableSelect;