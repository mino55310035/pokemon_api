'use client';

import { useState, useEffect, useCallback } from "react";
import { PokemonListItem } from "@/type/pokemon";
import { PokemonApi } from "@/lib/pokemonApi";
import { useInfiniteScroll } from "@/hooks/useInfiniteScroll";
import { PokemonCard } from "./PokemonCard";
import { LoadingSpinner } from "./LoadingSpinner";

export const PokemonList = () => {
    // ポケモン一覧
    const [pokemons, setPokemons] = useState<PokemonListItem[]>([]);
    // 現在のオフセット　(何番目から始まるか)
    const [offset, setOffset] = useState(0);
    // ローディング状態
    const [loading, setLoading] = useState(false);
    // 次のページがあるかどうか
    const [hasMore, setHasMore] = useState(true);

    // 次の20件のポケモンを取得する関数
    const loadMore = useCallback(async () => {
        if (loading || !hasMore) return;
        setLoading(true);
        try {
            const response = await PokemonApi.getPokemonList(20, offset);
            setPokemons( (prev) => [...prev, ...response.results]);
            setOffset((prev) => prev + 20);
            setHasMore(response.next !== null);
        } catch (error) {
            console.error('ポケモンリストの取得に失敗しました:', error);
        } finally {
            setLoading(false);
        }
    }, [loading, hasMore, offset]);

    const observerTarget = useInfiniteScroll({
        onLoadMore: loadMore,
        hasMore: hasMore,
        isLoading: loading,
    });

    useEffect(() => {
        loadMore();
    }, []);

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold text-center mb-8">ポケモン図鑑</h1>

            {/* ポケモン一覧 */}
            <div className="space-y-4">
                {pokemons.map((pokemon) => (
                    <PokemonCard 
                    key={pokemon.name} 
                    name={pokemon.name} 
                    url={pokemon.url} 
                    />
                ))}
            </div>

            {/* 番兵要素 */}
            <div ref={observerTarget} className="h-4"/>

            {/* ローディング表示 */}
            {loading && <LoadingSpinner />}

            {/* 全て読み込み完了 */}
            {!hasMore && <div className="text-center text-gray-500">全てのポケモンを表示しました</div>}
        </div>
    );
};