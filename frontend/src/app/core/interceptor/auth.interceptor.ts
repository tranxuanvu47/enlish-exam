import { HttpInterceptorFn } from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
    const token = localStorage.getItem('access_token');
    console.log('[AuthInterceptor] Token found:', !!token, token ? token.substring(0, 10) + '...' : 'null');

    if (token) {
        const cloned = req.clone({
            setHeaders: {
                Authorization: `Bearer ${token}`
            }
        });
        return next(cloned);
    }

    console.warn('[AuthInterceptor] No token found, request will fail 401 if guarded.');
    return next(req);
};
