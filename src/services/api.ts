
import axios from 'axios';

const API_BASE_URL = 'https://api.artic.edu/api/v1';

export interface Artwork {
    id: number;
    title: string;
    place_of_origin: string;
    artist_display: string;
    inscriptions: string;
    date_start: number;
    date_end: number;
}

export interface ApiResponse {
    pagination: {
        total: number;
        limit: number;
        offset: number;
        total_pages: number;
        current_page: number;
    };
    data: Artwork[];
}

export const getArtworks = async (page: number, limit = 12): Promise<ApiResponse> => {
    try {
        const response = await axios.get(`${API_BASE_URL}/artworks`, {
            params: {
                page,
                limit,
                fields: 'id,title,place_of_origin,artist_display,inscriptions,date_start,date_end'
            }
        });
        return response.data;
    } catch (error) {
        console.error("Error fetching artworks:", error);
        throw error;
    }
};
