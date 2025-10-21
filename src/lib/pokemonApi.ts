import { PokemonListResponse, PokemonDetail } from "@/type/pokemon";

const BASE_URL = "https://pokeapi.co/api/v2";

export const PokemonApi = {
    getPokemonList: async (
        limit: number = 20,
        offset: number = 0
    ): Promise<PokemonListResponse> => {
        const response = await fetch(
            `${BASE_URL}/pokemon?limit=${limit}&offset=${offset}`,
            {
                next: { revalidate: 3600 }
            }
        );
        if (!response.ok) {
            throw new Error("ポケモンリストの取得に失敗しました");
        }
        return response.json();
    },
    
    getPokemonDetail: async (nameOrId: string): Promise<PokemonDetail> => {
        const response = await fetch(
            `${BASE_URL}/pokemon/${nameOrId}`,
            {
                next: { revalidate: 3600 }
            }
        );
        if (!response.ok) {
            throw new Error("ポケモン詳細の取得に失敗しました");
        }
        return response.json();
    },
   
};
