import { API_BASE_URL } from './config';

const handleUnauthorized = () => {
    // Clear token and reload the page.
    // The App component will detect the missing token and show the login page.
    localStorage.removeItem('accessToken');
    window.location.reload();
};

const apiClient = async (endpoint: string, options: RequestInit = {}): Promise<Response> => {
    const token = localStorage.getItem('accessToken');
    const headers = new Headers(options.headers || {});

    if (token) {
        headers.set('Authorization', `Bearer ${token}`);
    }

    if (!headers.has('accept')) {
        headers.set('accept', 'application/json');
    }

    // For FormData, the browser sets the Content-Type header with the correct boundary.
    // Manually setting it will cause issues.
    if (!(options.body instanceof FormData) && options.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
    }

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...options,
            headers,
        });

        if (response.status === 401) {
            handleUnauthorized();
            // We throw an error to prevent the calling code from processing a bad response.
            // The page is about to reload anyway.
            throw new Error('Unauthorized');
        }

        return response;
    } catch (error) {
        // Handle network errors or the thrown 'Unauthorized' error.
        console.error('API Client Error:', error);
        
        // For 'Unauthorized', we need to return a promise that never resolves
        // to prevent the original caller from continuing execution before the reload happens.
        if ((error as Error).message === 'Unauthorized') {
            return new Promise(() => {});
        }
        
        // Re-throw other errors so the calling function's catch block can handle them.
        throw error;
    }
};

export default apiClient;
