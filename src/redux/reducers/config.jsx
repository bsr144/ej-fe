import * as actionTypes from '../actionTypes';

const runtimeUrl = (typeof window !== 'undefined' && window._env_ && window._env_.BASE_URL) || '';
const url = runtimeUrl && !runtimeUrl.startsWith('__') ? runtimeUrl : import.meta.env.VITE_BASE_URL;

export const initialState = {
    url,
    pages: {
        dashboard: 'atm',
        konfigurasi: 'akun',
        master: 'user'
    }
}

const configReducer = (state = initialState, action) => {
    switch(action.type){
        case actionTypes.CHANGE_PAGE: {
            return {
                ...state,
                pages: {
                    ...state.pages,
                    [action.key]: action.page
                }
            }
        }
        case actionTypes.DEFAULT_PAGE: {
            return {
                ...state,
                pages: {
                    ...initialState.pages
                }
            }
        }
        case actionTypes.AUTHENTICATE: {
            return {
                ...state,
                pages: {
                    ...initialState.pages
                }
            }
        }
        case actionTypes.LOGOUT: {
            return {
                ...state,
                pages: {
                    ...initialState.pages
                }
            }
        }
        default: {
            return state;
        }
    }
}

export default configReducer;